
from data import STOPS

stops = STOPS

total_steps = 20
current_step = 0

current_trip = "morning"
journey_running = False
current_stop_index = 0

bus_lat = stops[0]["lat"]
bus_lng = stops[0]["lng"]


def start_trip(trip):
    global current_trip, journey_running
    global current_stop_index, current_step
    global bus_lat, bus_lng

    if trip not in ("morning", "evening"):
        return False

    current_trip = trip
    journey_running = True
    current_step = 0

    if trip == "morning":
        current_stop_index = 0
    else:
        current_stop_index = len(stops) - 1

    bus_lat = stops[current_stop_index]["lat"]
    bus_lng = stops[current_stop_index]["lng"]

    return True


def end_trip():
    global journey_running
    journey_running = False
    return True


def get_next_index():
    if current_trip == "morning":
        return min(current_stop_index + 1, len(stops) - 1)

    return max(current_stop_index - 1, 0)


def advance():
    global current_stop_index, current_step
    global bus_lat, bus_lng

    if not journey_running:
        return get_current_position()

    next_index = get_next_index()

    start = stops[current_stop_index]
    end = stops[next_index]

    current_step += 1
    fraction = current_step / total_steps

    bus_lat = start["lat"] + (
        end["lat"] - start["lat"]
    ) * fraction

    bus_lng = start["lng"] + (
        end["lng"] - start["lng"]
    ) * fraction

    if current_step >= total_steps:
        current_stop_index = next_index
        current_step = 0

    return get_current_position()


def get_current_position():
    next_index = get_next_index()

    return {
        "lat": bus_lat,
        "lng": bus_lng,
        "next_stop_id": stops[next_index]["id"],
        "trip": current_trip,
        "running": journey_running,
    }
