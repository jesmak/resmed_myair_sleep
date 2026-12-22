"""Setup end to end with a mocked myAir (the nights, the room's conditions, sensors, import and websocket), and the coordinator's errors."""

import asyncio
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock, patch

import pytest
import voluptuous as vol
from homeassistant.const import CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.update_coordinator import UpdateFailed
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.components.recorder.common import async_wait_recording_done

from custom_components.resmed_myair_sleep.client.myair_client import (
    AuthenticationError,
    IncompleteAccountError,
    ParsingError,
    ServiceUnavailableError,
    StaleSessionError,
)
from custom_components.resmed_myair_sleep.const import (
    CONF_DEVICE_TOKEN,
    CONF_HUMIDITY_ENTITY,
    CONF_REGION,
    CONF_TEMPERATURE_ENTITY,
    DOMAIN,
    FIRST_SESSION_DAYS,
    OUTAGE_RETRY_MARGIN_S,
    SESSION_DAYS,
)
from custom_components.resmed_myair_sleep.coordinator import SleepCoordinator

from .conftest import START, UPLOAD, make_client


@pytest.fixture
def entry() -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        unique_id="SN0001",
        data={CONF_USERNAME: "matti.meikalainen@example.com", CONF_PASSWORD: "secret", CONF_REGION: "EU", CONF_DEVICE_TOKEN: "t"},
        options={CONF_TEMPERATURE_ENTITY: "sensor.bedroom_temperature", CONF_HUMIDITY_ENTITY: "sensor.bedroom_humidity"},
    )


async def test_setup_keeps_the_nights_with_the_rooms_conditions(recorder_mock, hass: HomeAssistant, freezer, entry):
    temperature = {"unit_of_measurement": "°C", "device_class": "temperature"}
    freezer.move_to(START - timedelta(hours=1))
    hass.states.async_set("sensor.bedroom_temperature", "20.0", temperature)
    hass.states.async_set("sensor.bedroom_humidity", "40", {"unit_of_measurement": "%"})
    await async_wait_recording_done(hass)
    freezer.move_to(START + timedelta(hours=4))
    hass.states.async_set("sensor.bedroom_temperature", "18.0", temperature)
    await async_wait_recording_done(hass)
    freezer.move_to(UPLOAD + timedelta(minutes=10))

    entry.add_to_hass(hass)
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=make_client()) as rest:
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    # The client tells Okta's and myAir's refusals apart by the errors such a session raises.
    assert rest.call_args.args[1]._raise_for_status is True
    night = entry.runtime_data.nights["2026-03-10"]
    assert datetime.fromisoformat(night["start"]) == START
    assert datetime.fromisoformat(night["end"]) == UPLOAD
    assert night["temperature"] == 19.0
    assert night["temperature_min"] == 18.0
    assert night["humidity"] == 40.0
    assert "start" not in entry.runtime_data.nights["2026-03-09"]

    assert hass.states.get("sensor.airsense_11_autoset_ahi").state == "1.4"
    assert hass.states.get("sensor.airsense_11_autoset_temperature").state == "19.0"
    assert hass.states.get("sensor.airsense_11_autoset_temperature").attributes["unit_of_measurement"] == "°C"
    assert hass.states.get("sensor.airsense_11_autoset_sleep_start").state == START.isoformat()

    response = await hass.services.async_call(
        DOMAIN,
        "import_nights",
        {
            "config_entry_id": entry.entry_id,
            "nights": [
                {"date": "2026-01-05", "ahi": 2.2, "usage_minutes": 390},
                {"date": "2026-03-10", "ahi": 9.9, "humidity": 55},
                {"date": "2026-03-11", "start": (START + timedelta(hours=5)).isoformat(), "usage_minutes": 60, "humidity": 55},
            ],
        },
        blocking=True,
        return_response=True,
    )
    assert response == {"nights_changed": 2}
    assert entry.runtime_data.nights["2026-03-10"]["ahi"] == 1.4
    assert entry.runtime_data.nights["2026-01-05"]["usage_minutes"] == 390
    assert "temperature" not in entry.runtime_data.nights["2026-01-05"]
    assert entry.runtime_data.nights["2026-03-11"]["temperature"] == 18.0
    assert entry.runtime_data.nights["2026-03-11"]["humidity"] == 55


async def test_without_room_sensors_and_the_nights_over_the_websocket(recorder_mock, hass: HomeAssistant, entry, hass_ws_client):
    entry = MockConfigEntry(domain=DOMAIN, unique_id="SN0001", data=entry.data, options={})
    entry.add_to_hass(hass)
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=make_client()):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
    assert hass.states.get("sensor.airsense_11_autoset_ahi") is not None
    assert hass.states.get("sensor.airsense_11_autoset_temperature") is None
    assert "temperature" not in entry.runtime_data.nights["2026-03-10"]

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/nights", "entity_id": "sensor.airsense_11_autoset_ahi"})
    result = await client.receive_json()
    assert [night["date"] for night in result["result"]["nights"]] == ["2026-03-09", "2026-03-10"]

    hass.states.async_set("sensor.someone_elses", "1")
    await client.send_json_auto_id({"type": f"{DOMAIN}/nights", "entity_id": "sensor.someone_elses"})
    assert (await client.receive_json())["error"]["code"] == "not_found"
    other_entry = MockConfigEntry(domain="other_integration")
    other_entry.add_to_hass(hass)
    other = er.async_get(hass).async_get_or_create(
        "sensor", "other_integration", "other-1", suggested_object_id="other_sensor", config_entry=other_entry
    )
    await client.send_json_auto_id({"type": f"{DOMAIN}/nights", "entity_id": other.entity_id})
    assert (await client.receive_json())["error"]["code"] == "not_found"
    await hass.config_entries.async_unload(entry.entry_id)
    await client.send_json_auto_id({"type": f"{DOMAIN}/nights", "entity_id": "sensor.airsense_11_autoset_ahi"})
    assert (await client.receive_json())["error"]["code"] == "not_loaded"


async def test_an_import_checks_its_values_and_fills_in_the_end(recorder_mock, hass: HomeAssistant, entry):
    entry = MockConfigEntry(domain=DOMAIN, unique_id="SN0001", data=entry.data, options={})
    entry.add_to_hass(hass)
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=make_client()):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    for night in (
        {"date": "2026-01-05", "start": "not a time"},
        {"date": "2026-01-05", "start": "2026-01-05T23:10:00"},
        {"date": "2026-01-05", "usage_minutes": 2.7},
    ):
        with pytest.raises(vol.Invalid):
            await hass.services.async_call(DOMAIN, "import_nights", {"config_entry_id": entry.entry_id, "nights": [night]}, blocking=True)
    assert "2026-01-05" not in entry.runtime_data.nights

    await hass.services.async_call(
        DOMAIN,
        "import_nights",
        {"config_entry_id": entry.entry_id, "nights": [{"date": "2026-01-05", "start": "2026-01-05T23:10:00+02:00", "usage_minutes": 390}]},
        blocking=True,
    )
    assert datetime.fromisoformat(entry.runtime_data.nights["2026-01-05"]["end"]) == datetime(2026, 1, 6, 3, 40, tzinfo=UTC)


def _coordinator(hass: HomeAssistant, entry: MockConfigEntry, client) -> SleepCoordinator:
    # Without the room's sensors, so the coordinator runs without the recorder.
    entry = MockConfigEntry(domain=DOMAIN, unique_id="SN0001", data=entry.data, options={})
    entry.add_to_hass(hass)
    return SleepCoordinator(hass, entry, client)


async def test_a_refused_login_asks_for_reauth(hass: HomeAssistant, entry):
    client = make_client()
    client.connect = AsyncMock(side_effect=AuthenticationError("no"))
    with pytest.raises(ConfigEntryAuthFailed):
        await _coordinator(hass, entry, client)._async_update_data()


async def test_myair_failing_with_a_status_is_an_update_that_failed(hass: HomeAssistant, entry):
    from aiohttp import ClientResponseError, RequestInfo
    from multidict import CIMultiDict
    from yarl import URL

    url = URL("https://graphql.example.com/graphql")
    client = make_client()
    client.get_user_device_data = AsyncMock(side_effect=ClientResponseError(RequestInfo(url, "POST", CIMultiDict(), url), (), status=502))
    with pytest.raises(UpdateFailed, match="status 502"):
        await _coordinator(hass, entry, client)._async_update_data()


async def test_only_an_admin_imports_nights(recorder_mock, hass: HomeAssistant, entry, hass_read_only_user):
    from homeassistant.core import Context
    from homeassistant.exceptions import Unauthorized

    entry = MockConfigEntry(domain=DOMAIN, unique_id="SN0001", data=entry.data, options={})
    entry.add_to_hass(hass)
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=make_client()):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    with pytest.raises(Unauthorized):
        await hass.services.async_call(
            DOMAIN,
            "import_nights",
            {"config_entry_id": entry.entry_id, "nights": [{"date": "2026-01-05", "usage_minutes": 390}]},
            blocking=True,
            context=Context(user_id=hass_read_only_user.id),
        )
    assert "2026-01-05" not in entry.runtime_data.nights


async def test_an_outage_retries_after_its_end(hass: HomeAssistant, freezer, entry):
    freezer.move_to(UPLOAD)
    client = make_client()
    client.get_user_device_data = AsyncMock(side_effect=ServiceUnavailableError("down", outage_end=UPLOAD + timedelta(minutes=10)))
    coordinator = _coordinator(hass, entry, client)
    with pytest.raises(UpdateFailed) as raised:
        await coordinator._async_update_data()
    assert raised.value.retry_after == 600 + OUTAGE_RETRY_MARGIN_S

    client.get_user_device_data = AsyncMock(side_effect=ServiceUnavailableError("down", outage_end=UPLOAD - timedelta(minutes=10)))
    with pytest.raises(UpdateFailed) as raised:
        await coordinator._async_update_data()
    assert raised.value.retry_after is None


async def test_a_dropped_session_logs_in_again_once(hass: HomeAssistant, entry):
    client = make_client()
    records = client.get_sleep_records.return_value
    client.get_sleep_records = AsyncMock(side_effect=[StaleSessionError("gone"), records])
    data = await _coordinator(hass, entry, client)._async_update_data()
    assert data.latest["date"] == "2026-03-10"
    client.connect.assert_awaited_with(force=True)

    client.get_sleep_records = AsyncMock(side_effect=StaleSessionError("gone"))
    with pytest.raises(UpdateFailed):
        await _coordinator(hass, entry, client)._async_update_data()


async def test_an_account_whose_setup_isnt_finished_fails_the_update(hass: HomeAssistant, entry):
    client = make_client()
    client.get_user_device_data = AsyncMock(side_effect=IncompleteAccountError("badRequest: equipmentNotAssigned"))
    with pytest.raises(UpdateFailed, match="equipmentNotAssigned"):
        await _coordinator(hass, entry, client)._async_update_data()


def _therapy_day(day: str, start: datetime, end: datetime) -> dict:
    return {
        "date": day,
        "therapyStatusEvents": [
            {"eventType": "maskOn", "date": start.isoformat()},
            {"eventType": "maskOff", "date": end.isoformat()},
        ],
    }


async def test_a_corrected_session_takes_the_conditions_the_recorder_covers(recorder_mock, hass: HomeAssistant, freezer, entry):
    client = make_client()
    freezer.move_to(START - timedelta(hours=2))
    hass.states.async_set("sensor.bedroom_temperature", "20.0")
    await async_wait_recording_done(hass)
    freezer.move_to(START + timedelta(hours=4))
    hass.states.async_set("sensor.bedroom_temperature", "18.0")
    await async_wait_recording_done(hass)
    freezer.move_to(UPLOAD + timedelta(minutes=10))
    entry.add_to_hass(hass)
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=client):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
    coordinator = entry.runtime_data
    night, older = coordinator.nights["2026-03-10"], coordinator.nights["2026-03-09"]
    assert night["temperature"] == 19.0
    older["temperature"] = 17.0

    # The older night's session began before the recorder's first state.
    client.get_therapy_days.return_value = [
        _therapy_day("2026-03-10", START, START + timedelta(hours=5)),
        _therapy_day("2026-03-09", START - timedelta(hours=8), START - timedelta(hours=1)),
    ]
    await coordinator.async_refresh()
    assert night["temperature"] == 19.6
    assert datetime.fromisoformat(older["end"]) == START - timedelta(hours=1)
    assert older["temperature"] == 17.0


async def test_an_import_keeps_the_end_myair_gave(recorder_mock, hass: HomeAssistant, entry):
    client = make_client()
    client.get_therapy_days.return_value = [_therapy_day("2026-03-09", START, UPLOAD)]
    entry.add_to_hass(hass)
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=client):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
    await entry.runtime_data.import_nights([{"date": "2026-03-09", "humidity": 50.0}])
    assert datetime.fromisoformat(entry.runtime_data.nights["2026-03-09"]["end"]) == UPLOAD


async def test_failing_therapy_events_leave_the_estimate(hass: HomeAssistant, freezer, entry, caplog):
    freezer.move_to(UPLOAD)
    today = dt_util.now().date()
    client = make_client()
    client.get_therapy_days = AsyncMock(side_effect=ParsingError("no events"))
    coordinator = _coordinator(hass, entry, client)
    for _ in range(2):
        data = await coordinator._async_update_data()
    assert datetime.fromisoformat(data.latest["end"]) == UPLOAD
    assert caplog.text.count("so they are estimated: no events") == 1
    client.get_therapy_days.assert_awaited_with(today - timedelta(days=FIRST_SESSION_DAYS), today)

    # Only the first answer covers the longer time.
    client.get_therapy_days = AsyncMock(return_value=[])
    await coordinator._async_update_data()
    client.get_therapy_days.assert_awaited_with(today - timedelta(days=FIRST_SESSION_DAYS), today)
    await coordinator._async_update_data()
    client.get_therapy_days.assert_awaited_with(today - timedelta(days=SESSION_DAYS), today)


async def test_renamed_room_sensors_are_followed(recorder_mock, hass: HomeAssistant, entry):
    registry = er.async_get(hass)
    registry.async_get_or_create("sensor", "test", "temperature", suggested_object_id="bedroom_temperature")
    entry.add_to_hass(hass)
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=make_client()):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        # Twice, as the new ID is followed only once the entry has been reloaded.
        for old, new in (("bedroom_temperature", "room_temperature"), ("room_temperature", "attic_temperature")):
            registry.async_update_entity(f"sensor.{old}", new_entity_id=f"sensor.{new}")
            await hass.async_block_till_done()
            assert entry.options == {CONF_TEMPERATURE_ENTITY: f"sensor.{new}", CONF_HUMIDITY_ENTITY: "sensor.bedroom_humidity"}


async def test_a_rename_during_a_reload_or_an_outage_is_followed(recorder_mock, hass: HomeAssistant, entry):
    registry = er.async_get(hass)
    for kind in ("temperature", "humidity"):
        registry.async_get_or_create("sensor", "test", kind, suggested_object_id=f"bedroom_{kind}")
    entry.add_to_hass(hass)
    client = make_client()
    asked, answers = asyncio.Event(), asyncio.Event()

    async def connect(**_: bool) -> None:
        asked.set()
        await answers.wait()

    client.connect = AsyncMock(side_effect=ServiceUnavailableError("down"))
    with patch("custom_components.resmed_myair_sleep.RESTClient", return_value=client):
        assert not await hass.config_entries.async_setup(entry.entry_id)
        client.connect = AsyncMock(side_effect=connect)
        registry.async_update_entity("sensor.bedroom_temperature", new_entity_id="sensor.room_temperature")
        async with asyncio.timeout(5):
            await asked.wait()
        registry.async_update_entity("sensor.bedroom_humidity", new_entity_id="sensor.room_humidity")
        answers.set()
        await hass.async_block_till_done()
    assert entry.options == {CONF_TEMPERATURE_ENTITY: "sensor.room_temperature", CONF_HUMIDITY_ENTITY: "sensor.room_humidity"}
    # Set up again after each rename, the second one's after waiting for the first one's.
    assert client.connect.call_count == 2
