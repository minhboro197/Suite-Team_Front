# Aurora — Real-Time Collaborative Project Management & AI Workspace

Backend: https://github.com/minhboro197/Suite-Team-App

**Aurora** is a full-stack, real-time collaborative workspace designed to streamline team workflows. Combining live Kanban boards, instant team messaging, Gantt timeline scheduling, centralized file management, and AI-driven productivity tools, Aurora ensures every team member stays synchronized without ever hitting refresh.

## Key Features

### Real-Time Collaboration (WebSockets & Event-Driven Sync)

* **Live Kanban Board & Task Comments:** Drag-and-drop tasks across columns (`task_status`, `task_priority`) with instant state propagation to all connected clients. Task-level comment threads update live alongside the work.

* **Instant Team Chat & Media Sharing:** Low-latency team messaging (`WebSocket`) supporting direct file attachments and multimedia previews.

### Project Planning & Asset Management

* **Interactive Gantt Chart Timeline:** Automatically visualizes tasks with defined `start_time` and `end_time` attributes, enabling teams to identify schedule overlaps and bottlenecks early.

* **Centralized File Repository:** Project-wide asset hub backed by Amazon S3 with instant name-based search and one-click downloads.

* **Multi-Team Hierarchy & RBAC:** Structured workspace model (`Project` $\rightarrow$ `Team` $\rightarrow$ `Team Member`) supporting role-based access control (`role_in_team`, global `roles`) and email invitations.

### AI-Powered Workflow Automation

* **Meeting Minutes** $\rightarrow$ **Actionable Tasks:** Parses raw meeting notes using LLM integration to automatically extract action items and populate tasks directly onto the project Kanban board.

* **On-Demand Chat Summarization:** Condenses lengthy team chat histories into concise, actionable bullet points so members can catch up in seconds.

* **Distributed AI Rate Limiting:** Protects LLM endpoints from abuse and unexpected token cost spikes using Redis-backed request throttling.

## System Architecture

Aurora is engineered for high availability, horizontal scalability, and strict network isolation on **Amazon Web Services (AWS)**:



### Architectural Highlights

<img width="945" height="611" alt="image" src="https://github.com/user-attachments/assets/67fb1ffc-bb1f-404b-a027-613ed9d066ac" />


* **Network Security (VPC Isolation):** Deployed inside a custom Amazon VPC (`10.0.0.0/16`) segmented into **Private App Subnets** (ECS containers) and **Private Data Subnets** (RDS PostgreSQL). Zero direct public internet exposure for backend services or databases.

* **Path-Based Routing via ALB:** Single entry point routing static frontend traffic (`/*`) and API/WebSocket traffic (`/api/*`, `/ws/*`) seamlessly with SSL/TLS termination.

* **Distributed Event Streaming (Apache Kafka):** Decouples real-time events (board mutations, chat messages, AI background jobs) across backend service instances, ensuring reliable message delivery and horizontal scalability.

* **Distributed Rate Limiting (Redis):** Enforces per-user/team request quotas on AI routes to prevent API abuse and control LLM inference costs across horizontally scaled backend containers.

* **Private S3 Access via VPC Gateway Endpoint:** Media and file uploads/downloads communicate directly with Amazon S3 over the internal AWS network without traversing the public internet.

## Database Schema (ERD)

<img width="940" height="622" alt="image" src="https://github.com/user-attachments/assets/53a67de0-e4c8-4c0e-8c21-7b07d8f340ef" />


Aurora uses a normalized relational schema in **PostgreSQL** designed for multi-tenant project isolation and fast relational queries:

* **`users`**: Stores user profiles, credentials, and system-level `roles`.

* **`project`**: Top-level workspace entity linked to its creator (`created_by`) with custom themes and timestamps.

* **`team` & `team_member`**: Composite-key junction table (`team_id`, `user_id`) enabling a many-to-many relationship between users and teams, complete with team-specific permissions (`role_in_team`).

* **`task`**: Core work unit linked to `project_id`, `team_id`, and assignee `user_id`, tracking status, priority, and Gantt date ranges (`start_time`, `end_time`).

* **`comment`**: Real-time discussion threads anchored to specific tasks and authors.

* **`messages`**: Persistent chat log scoped by `team_id`, supporting multiple message payload types (`type` flag for text vs. file attachments).

## Tech Stack

| Layer | Technologies | 
| ----- | ----- | 
| **Frontend** | React, React Router, Tailwind CSS, FontAwesome, Intersection Observer API | 
| **Backend** | Java / Spring Boot (JDBC, WebSocket/STOMP, RESTful APIs), AWS SDK | 
| **Messaging & Rate Limiting** | Apache Kafka (Event Streaming), Redis (Distributed AI Rate Limiting) | 
| **Database & Storage** | PostgreSQL (Amazon RDS), Amazon S3 (Object Storage) | 
| **Cloud & DevOps** | AWS ECS (Container Orchestration), Application Load Balancer (ALB), Amazon VPC | 
| **AI Integration** | LLM API (Prompt Engineering for Task Extraction & Thread Summarization) | 

## Engineering Methodologies & Best Practices

* **Event-Driven & Microservice-Ready Design:** Using Kafka as an asynchronous event backbone prevents tight coupling between core CRUD operations, real-time WebSocket broadcasts, and latency-sensitive AI processing.

* **Cost & Abuse Protection via Distributed Throttling:** Implemented Redis-backed rate limiting specifically around expensive AI endpoints to maintain predictable LLM API usage across stateless backend replicas.

* **Defense-in-Depth Cloud Security:** Strict separation of compute and data layers using private subnets, security groups, and VPC Gateway Endpoints for AWS service communication.


* **Normalized Relational Data Modeling:** Enforced referential integrity with foreign keys, composite primary keys for membership tables, and explicit audit timestamps (`create_at`, `updated_at`) across all entities.
