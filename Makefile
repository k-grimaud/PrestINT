.PHONY: up down build network_fix demo_up

up:
	docker compose up -d

build:
	docker compose up -d --build

down:
	docker compose down $(if $(V),-v)

network_fix:
	for n in edge data mail_mock; do docker network connect --alias backend prestint_$$n prestint-backend-1 2>/dev/null || true; done
	for n in edge mail_mock; do docker network connect --alias caddy prestint_$$n prestint-caddy-1 2>/dev/null || true; done
	docker restart prestint-backend-1 prestint-caddy-1

demo_up: up network_fix
