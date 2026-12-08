# to edit the database 

```sh
docker compose exec db psql -U <POSTGRES_USER> -d <POSTGRES_DB>
```


## requests

```sh
SELECT service_id, status, context FROM ongoing_service ORDER BY service_id;
```

##delete

```sh
DELETE FROM message;
DELETE FROM ongoing_service;
COMMIT;
```


# quit
```sh
\q
```