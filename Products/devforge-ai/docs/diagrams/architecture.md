# Diagrams

## Use Case Diagram

```mermaid
flowchart LR
  User((User))
  Owner((Owner/Admin))
  User --> Register[Register]
  User --> Login[Login]
  User --> Dashboard[Access Dashboard]
  User --> Profile[Manage Profile]
  Owner --> RBAC[Authorize Platform Actions]
```

## ER Diagram

```mermaid
erDiagram
  USER {
    ObjectId id
    string name
    string email
    string password
    string role
    string status
    string avatarUrl
    object preferences
    date lastLoginAt
  }
```

## DFD Level 0

```mermaid
flowchart LR
  U[User] --> A[DevForge AI Platform]
  A --> DB[(MongoDB)]
  A --> SMTP[Nodemailer SMTP]
  A --> RT[Socket.IO Gateway]
```

## DFD Level 1

```mermaid
flowchart TD
  UI[React Dashboard] --> API[Express API]
  API --> Auth[Auth Controller]
  Auth --> Service[Auth Service]
  Service --> UserModel[User Model]
  UserModel --> Mongo[(MongoDB)]
  API --> Swagger[Swagger Docs]
```

## DFD Level 2: Authentication

```mermaid
flowchart TD
  Form[Login/Register Form] --> Validate[Request Validation]
  Validate --> Service[Auth Service]
  Service --> Hash[bcrypt Password Check/Hash]
  Service --> User[(User Collection)]
  Service --> JWT[JWT Sign]
  JWT --> Client[Persisted Client Session]
```

## UML Class Diagram

```mermaid
classDiagram
  class User {
    +String name
    +String email
    +String password
    +String role
    +String status
    +Object preferences
    +comparePassword(candidate)
  }
  class AuthService {
    +registerUser(payload)
    +loginUser(payload)
    +updateUserProfile(user, payload)
    +changeUserPassword(userId, payload)
  }
  class AuthController {
    +register(req,res)
    +login(req,res)
    +me(req,res)
  }
  AuthController --> AuthService
  AuthService --> User
```

## Sequence Diagram: Login

```mermaid
sequenceDiagram
  actor User
  participant UI as React LoginPage
  participant API as Express Auth Route
  participant SVC as AuthService
  participant DB as MongoDB
  User->>UI: Submit credentials
  UI->>API: POST /auth/login
  API->>SVC: loginUser(payload)
  SVC->>DB: find user by email
  DB-->>SVC: user with password
  SVC->>SVC: bcrypt compare
  SVC-->>API: user + JWT
  API-->>UI: success response
  UI->>UI: persist token and navigate
```

## Activity Diagram

```mermaid
flowchart TD
  Start([Start]) --> HasAccount{Has account?}
  HasAccount -- No --> Register[Register]
  HasAccount -- Yes --> Login[Login]
  Register --> Token[Receive JWT]
  Login --> Token
  Token --> Dashboard[Open Dashboard]
  Dashboard --> Logout{Logout?}
  Logout -- Yes --> End([End Session])
  Logout -- No --> Dashboard
```

## State Diagram

```mermaid
stateDiagram-v2
  [*] --> Anonymous
  Anonymous --> Authenticated: login/register success
  Authenticated --> Bootstrapping: refresh page
  Bootstrapping --> Authenticated: /auth/me success
  Bootstrapping --> Anonymous: token invalid
  Authenticated --> Anonymous: logout
```

## Component Diagram

```mermaid
flowchart LR
  React[React Vite Frontend] --> API[Express API]
  React --> SocketClient[Socket.IO Client]
  API --> Mongo[(MongoDB)]
  API --> SocketServer[Socket.IO Server]
  API --> Mail[Nodemailer]
  API --> Swagger[Swagger UI]
```

## Deployment Diagram

```mermaid
flowchart TD
  Browser --> CDN[Frontend Static Host]
  Browser --> APIHost[Node API Host]
  APIHost --> Mongo[(MongoDB Atlas or Local MongoDB)]
  APIHost --> SMTP[SMTP Provider]
  APIHost --> Files[File Storage]
```
