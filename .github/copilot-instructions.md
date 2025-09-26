# Pet Management Platform Overview

## Platform Architecture

We are building a comprehensive **pet management platform** that consists of multiple interconnected applications utilizing a shared Supabase backend. This platform serves the entire pet care ecosystem from veterinary hospitals to pet stores and mobile pet owners.

## Backend Infrastructure

- **Database**: Supabase (PostgreSQL)
- **Architecture**: Multi-tenant with shared global schema
- **Data Storage**: Centralized tables serving all applications
- **Authentication**: Supabase Auth with role-based access control

## Applications Ecosystem

### 1. **Furfield Mobile App** 📱
- **Purpose**: Pet owner mobile application
- **Status**: Development in progress (GitHub data not available)
- **Users**: Pet owners and pet enthusiasts
- **Functionality**: Pet management, health tracking, service booking

### 2. **HMS (Hospital Management System)** 🏥
- **Purpose**: Veterinary hospital management application
- **Status**: Active development
- **Users**: Veterinary staff, hospital administrators
- **Functionality**: Patient management, appointment scheduling, medical records, billing

### 3. **Organization Management App** ��
- **Purpose**: Business entity definition and management
- **Type**: Mini-application
- **Users**: Business owners and administrators
- **Functionality**: Organization setup, entity creation, business configuration

### 4. **Platform Admin Portal** ⚙️ *(Current Application)*
- **Purpose**: Overall platform management and administration
- **Status**: Currently under development
- **Users**: Platform administrators and system managers
- **Functionality**: System configuration, user management, subscription management, analytics

## Workflow Hierarchy

```
Organization (Business Owner)
    ├── HMS (Veterinary Hospital)
    ├── E-Store (Online Pet Store)
    ├── Physical Store (Brick & Mortar Pet Store)
    └── Channel Partner (Third-party Partners)
```

### Business Flow
1. **Organization Creation**: Business owner creates an organization profile
2. **Entity Setup**: Under each organization, various entities can be created based on business needs
3. **Module Subscription**: Organizations subscribe to specific modules based on their size and requirements
4. **Multi-Entity Management**: Single organization can manage multiple entity types

## Entity Types

### **HMS (Hospital Management System)**
- Veterinary clinics and hospitals
- Medical practice management
- Patient care and treatment tracking

### **E-Store**
- Online pet product sales
- E-commerce functionality
- Digital storefront management

### **Physical Store**
- Brick-and-mortar pet stores
- Inventory management
- Point-of-sale systems

### **Channel Partner**
- Third-party service providers
- Partner integration and management
- Referral and collaboration systems

## Current Development Focus

### HMS Module Development
We are currently focused on setting up the **HMS (Hospital Management System)** and its associated modules. Key areas include:

- **Modular Architecture**: Configurable modules that organizations can subscribe to
- **Scalable Subscriptions**: Different module packages based on organization size and needs
- **Feature Management**: Granular control over HMS functionality
- **Integration Ready**: Seamless integration with other platform applications

### Platform Administration
The **Platform Admin Portal** (current application) provides:

- **System-wide Configuration**: Global settings and parameters
- **User Management**: Platform-wide user administration
- **Subscription Management**: Module and service subscription handling
- **Analytics & Monitoring**: Platform usage and performance insights
- **Multi-tenant Support**: Organization and entity management

## Technical Stack

- **Frontend**: React + TypeScript
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **Authentication**: Supabase Auth with RLS (Row Level Security)
- **Deployment**: Vercel/Netlify
- **Database**: PostgreSQL with global and tenant-specific schemas

## Platform Benefits

- **Unified Data**: Single source of truth across all applications
- **Scalable Architecture**: Modular design supporting growth
- **Multi-tenant**: Secure data isolation with shared infrastructure
- **Flexible Subscriptions**: Pay-for-what-you-use module system
- **Integrated Ecosystem**: Seamless data flow between all applications

## Other important information
-**Every user has a unique platform_id aka user_platform_id
-**Every entity has a unique platform_id aka entity_platform_id
-**Organization is a special entity that contains all other entities
-**Organization is the legal entity created
-**Other entities like hospitals,estores,pstores,channel partners, etc are created under each organization
-**Entities are subscribed to

---

*This document provides the foundational context for the pet management platform and the current Platform Admin Portal development efforts.*

