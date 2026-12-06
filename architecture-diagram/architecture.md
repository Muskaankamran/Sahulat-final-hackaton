# Sahulat — System Architecture & Data Flow Diagram

```mermaid
flowchart TB
    subgraph Client["Frontend (React 18 + Vite + Tailwind CSS)"]
        UI_Pub["Public Marketplace & Live Tracking"]
        UI_Cust["Customer Dashboard & Wallet"]
        UI_Prov["Provider Studio & Doc Upload"]
        UI_Admin["Admin Command Center & Verifications"]
        SockClient["Socket.IO Client (JWT Auth)"]
    end

    subgraph Server["Backend API (Node.js + Express + Socket.IO)"]
        AuthMW["JWT Auth & Role RBAC Middleware"]
        MulterMW["Multer Memory Storage (File Type/Size Guard)"]
        BookingCtrl["Booking Lifecycle & Atomic Counter"]
        WalletCtrl["Idempotent Wallet & Escrow Engine"]
        SockSrv["Socket.IO Room Manager (user:<id>)"]
    end

    subgraph External["Cloud Infrastructure"]
        Mongo[(MongoDB Atlas
Users, Profiles, Services,
Bookings, Wallets, Txns)]
        IK[("ImageKit CDN
Verification Docs & Service Images")]
    end

    UI_Pub & UI_Cust & UI_Prov & UI_Admin -->|REST HTTPS + Bearer JWT| AuthMW
    AuthMW --> BookingCtrl & WalletCtrl
    UI_Prov -->|Multipart FormData| MulterMW --> IK
    IK -->|Secure URL + fileId| Mongo
    BookingCtrl & WalletCtrl <--> Mongo
    BookingCtrl -->|Emit Real-Time Events| SockSrv
    SockSrv <-->|WebSocket| SockClient
```

## Booking State Machine (Backend Enforced)
```mermaid
stateDiagram-v2
    [*] --> Requested : Customer books verified provider
    Requested --> Accepted : Verified Provider accepts
    Requested --> Cancelled : Customer or Provider cancels
    Accepted --> On_the_way : Provider dispatches
    Accepted --> Cancelled : Customer cancels
    On_the_way --> In_Progress : Provider arrives & starts
    In_Progress --> Completed : Provider finishes job
    Completed --> [*]
    Cancelled --> [*]
```
