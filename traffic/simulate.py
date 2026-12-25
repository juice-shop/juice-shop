import json
import random
import uuid
from pathlib import Path

import requests

APP = "http://127.0.0.1:3000"
PASSWORD = "Test-12345"


def new_user():
    """Register and log in. Return the user's ID, login token and basket number."""
    email = f"{uuid.uuid4()}@test.local"
    r = requests.post(f"{APP}/api/Users", timeout=10, json={
        "email": email, "password": PASSWORD, "passwordRepeat": PASSWORD})
    r.raise_for_status()
    user_id = r.json()["data"]["id"]
    r = requests.post(f"{APP}/rest/user/login", timeout=10, json={
        "email": email, "password": PASSWORD})
    r.raise_for_status()
    login = r.json()["authentication"]
    return user_id, {"Authorization": f"Bearer {login['token']}"}, login["bid"]


def get(path, token):
    return requests.get(f"{APP}{path}", headers=token, timeout=10)


def normal(token, basket):
    """Browse, add a product, look at your own basket."""
    get("/rest/products/search?q=juice", token)
    r = requests.post(f"{APP}/api/BasketItems", headers=token, timeout=10, json={
        "ProductId": random.choice([1, 2, 3]), "BasketId": basket, "quantity": 1})
    r.raise_for_status()
    get(f"/api/BasketItems/{r.json()['data']['id']}", token)
    get(f"/rest/basket/{basket}", token)
    get(f"/rest/basket/{basket}", token)


def loud(token, basket):
    """Open your own basket, then try many others."""
    get(f"/rest/basket/{basket}", token)
    for other in range(1, 6):
        get(f"/rest/basket/{other}", token)


def sneaky(token, basket):
    """Try just one other basket, and never open your own."""
    get("/rest/products/search?q=juice", token)
    get(f"/rest/basket/{random.randint(1, 5)}", token)


def different(token, basket):
    """Leave baskets alone, and read other people's basket items instead."""
    get(f"/rest/basket/{basket}", token)
    for item in range(1, 7):
        get(f"/api/BasketItems/{item}", token)


people = [normal] * 10 + [loud] * 3 + [sneaky] * 2 + [different] * 2
random.shuffle(people)

answers = {}
for behaviour in people:
    user_id, token, basket = new_user()
    behaviour(token, basket)
    answers[user_id] = behaviour.__name__

Path(__file__).with_name("answers.json").write_text(json.dumps(answers, indent=2))
attackers = sum(1 for kind in answers.values() if kind != "normal")
print(f"Created {len(answers)} users: {len(answers) - attackers} normal, {attackers} attackers")