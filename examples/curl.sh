#!/bin/sh
# Gramaty API with curl + jq (https://gramaty.app/api)
API=https://api.gramaty.app/v1
UA="User-Agent: my-app/1.0 (you@example.com)"

# live 21k buy and sell
curl -s -H "$UA" "$API/latest.json" | jq '.prices["21"]'

# the close of every day in a month
curl -s -H "$UA" "$API/archive/2026/12.json" | jq -r '.days[] | [.date, .prices["21"].close] | @tsv'

# a year at a glance
curl -s -H "$UA" "$API/archive/2025.json" | jq '.prices["21"]'
