#!/usr/bin/env bash
TOKEN="eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJkYXRhIjp7ImlkIjoxLCJlbWFpbCI6ImF0dGFja2VyQGV2aWwudGVzdCIsInJvbGUiOiJhZG1pbiJ9LCJpYXQiOjE3OTQ3Mzk2NzN9.v6m6Lz_oUS0GLtAKOEaimjQXn4KgWSIGRPu1SuTWgB3KOVT3-D_nkjxbr3CruGKF-ImY7UscUCKWDprTGkJQyChalvKGZihNhBL9TMaMpByxnnPNZaV1yY2nZLP_tHd2R-jz82kO0zJfFAAS6MRFnU9xtE4JKCZe4A6fW0vjmzU"
echo "Без токена:"; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/api/Users
echo "З підробленим токеном:"; curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/api/Users -H "Authorization: Bearer $TOKEN"
