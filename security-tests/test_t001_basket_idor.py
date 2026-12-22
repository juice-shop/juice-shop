import uuid
import requests

APP = "http://localhost:3000"


def new_user():
    """Register a user, log in, and return their login token and basket number."""
    email = f"{uuid.uuid4()}@test.local"
    password = "Test-12345"

    r = requests.post(f"{APP}/api/Users", timeout=10, json={
        "email": email, "password": password, "passwordRepeat": password})
    r.raise_for_status()

    r = requests.post(f"{APP}/rest/user/login", timeout=10, json={
        "email": email, "password": password})
    r.raise_for_status()

    login = r.json()["authentication"]
    return {"Authorization": f"Bearer {login['token']}"}, login["bid"]


def test_user_cannot_read_another_basket():
    attacker, attacker_basket = new_user()
    victim, victim_basket = new_user()

    # The attacker can open their own basket
    own = requests.get(f"{APP}/rest/basket/{attacker_basket}", headers=attacker, timeout=10)
    assert own.status_code == 200

    # The attacker must NOT be able to open the victim's basket
    attack = requests.get(f"{APP}/rest/basket/{victim_basket}", headers=attacker, timeout=10)
    assert attack.status_code in (403, 404), "IDOR: attacker read the victim's basket!"