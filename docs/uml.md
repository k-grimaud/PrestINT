# UML — modèles SQLAlchemy

Source : `apps/backend/src/infra/models/` (identity.py, audit.py, messaging.py). Toutes les classes héritent de `Base(DeclarativeBase)`.

```mermaid
classDiagram
    direction LR

    class Association {
        <<association>>
        +varchar50 asso_id PK
        +varchar50 name
        +varchar15 status
    }
    class Users {
        <<users>>
        +UUID user_id PK
        +varchar255 email UNIQUE sur lower(email)
        +varchar500 password_hashed
        +varchar50 first_name
        +varchar50 last_name
    }
    class Permission {
        <<permission>>
        +varchar50 asso_id PK FK
        +UUID user_id PK FK
        +Role? permission
    }
    class Picture {
        <<picture>>
        +int picture_id PK
        +varchar50 asso_id FK
        +varchar512 path
    }
    class List_Service {
        <<list_service>>
        +int list_service_id PK
        +varchar50 asso_id FK
        +varchar255 name
        +JSONB template défaut []
        +int approximative_cost
        +varchar50 approximative_time
        +text description
        +varchar512 path
        +bool archived défaut false
    }
    class Ongoing_Service {
        <<ongoing_service>>
        +int service_id PK
        +varchar50 asso_id FK
        +UUID client_id FK
        +int type_service_id FK
        +timestamptz created_at défaut now()
        +timestamptz? end_at
        +Status status
        +text context
    }
    class Message {
        <<message>>
        +int message_id PK
        +int service_id FK
        +UUID sender_id FK
        +varchar1000 message
        +timestamptz delivered_at défaut now()
        +timestamptz? read_at
    }
    class UserSession {
        <<sessions>>
        +UUID id PK
        +UUID user_id FK
        +timestamptz created_at défaut now()
        +timestamptz expires_at
        +timestamptz? revoked_at
    }
    class AuditEvent {
        <<audit_events>>
        +int id PK
        +timestamptz occurred_at défaut now()
        +UUID? user_id FK
        +INET ip
        +str event_type
        +JSONB? detail
    }
    class RateLimit {
        <<rate_limits>>
        +str bucket PK
        +int count défaut 0
        +timestamptz expires_at
    }
    class OtpCode {
        <<otp_codes>>
        +UUID id PK
        +varchar255 email INDEX
        +varchar64 code_hash
        +timestamptz created_at défaut now()
        +timestamptz expires_at
        +int attempts défaut 0
        +timestamptz? consumed_at
    }

    Association "1" -- "0..*" Permission
    Users "1" -- "0..*" Permission
    Association "1" -- "0..*" Picture
    Association "1" -- "0..*" List_Service
    Association "1" -- "0..*" Ongoing_Service
    Users "1" -- "0..*" Ongoing_Service : client_id
    List_Service "1" -- "0..*" Ongoing_Service : type_service_id
    Ongoing_Service "1" -- "0..*" Message : service_id
    Users "1" -- "0..*" Message : sender_id
    Users "1" -- "0..*" UserSession
    Users "0..1" -- "0..*" AuditEvent
```

**Légende — fichier source** (`apps/backend/src/infra/models/`)

| Fichier | Classes |
|---|---|
| `identity.py` | Association, Users, Permission, Picture, List_Service, Ongoing_Service |
| `audit.py` | UserSession, AuditEvent, RateLimit, OtpCode |
| `messaging.py` | Message |

Remarques :
- `?` = colonne nullable. Stéréotype = nom de la table.
- `RateLimit` et `OtpCode` sont isolées (aucune clé étrangère).
- `Role` = `org_admin` (président), `org_member` (membre), `org_viewer` (collaborateur, sans droit pour l'instant), stocké en `varchar15` ; `null` = aucun droit.
- `Status` = `demande`, `acceptee`, `refusee`, `cloturee`, stocké en `varchar25`. Les transitions autorisées sont dans `TRANSITIONS` (`chat/routes.py`), toute autre renvoie 409.
- `archived` : prestation masquée du catalogue. Une prestation n'est supprimable que si elle n'a aucune demande, sinon on l'archive.
- `description` et `context` sont en `text` (migration `d4ea215f857f`).
- `template` : liste d'étapes `{id, name, duration_days, assignee_id?}` validée par `service/template.py` (20 étapes max, ids uniques).
