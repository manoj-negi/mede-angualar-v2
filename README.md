# Angular 20 Dashboard

## Project Overview

This repository contains the **Angular 20 Dashboard** application, which is the latest version and complete rewrite of the legacy **CMS Frontend Emplex** application.

## Repository Structure

### 1. `angular20-dashboard/` (Current Repository)
- **Technology**: Angular 20 (Latest)
- **Status**: Active development, modern implementation
- **Architecture**: Modern Angular with standalone components, signals, and latest best practices
- **Build System**: Vite + Angular CLI
- **Styling**: SCSS with modern CSS features

### 2. `cms_frontend_emplex/` (Legacy Repository)
- **Technology**: AngularJS (Angular 1.x)
- **Status**: Legacy, deprecated
- **Architecture**: Traditional AngularJS with modules and controllers
- **Build System**: Angular CLI (older version)
- **Styling**: SCSS with legacy patterns

## Migration Context

### What We're Doing
We are migrating from the legacy **CMS Frontend Emplex** (AngularJS) application to a modern **Angular 20 Dashboard** application.

### Why This Migration
- **Technology Upgrade**: Moving from AngularJS (EOL) to Angular 20 (Latest)
- **Performance**: Modern Angular offers better performance, tree-shaking, and bundle optimization
- **Developer Experience**: Better tooling, TypeScript support, and modern development practices
- **Maintainability**: Cleaner architecture, better testing capabilities, and easier debugging
- **Future-Proof**: Angular 20 is actively maintained with regular updates and security patches

### Migration Strategy
- **Complete Rewrite**: Not a direct port, but a complete reimplementation
- **Feature Parity**: Maintaining all existing functionality while improving UX/UI
- **Modern Patterns**: Using standalone components, signals, and latest Angular features
- **Responsive Design**: Ensuring the new application works across all devices

## Key Features Being Migrated

Based on the repository structure, the following major modules are being migrated:

### Admin Modules
- Dashboard & Daily Dashboard
- Departments Management
- Documents Management
- Features Management
- Idea Management (Categories, Generator)
- Knowledge Areas
- Kudos System
- Learning Management
- News Management
- Organization Management
- Polls & Surveys
- Portal Management
- Profile Management
- Question Factory & Quiz System
- Push Notifications
- Shop Management
- Tags Management
- User Management

### Core Features
- Authentication System
- Layout Management (Header, Sidebar, Right Sidebar)
- Shared Components Library
- Core Services & Guards
- Internationalization (i18n) Support

## Environment Configuration

### Overview
The application uses Angular's environment system to manage different configurations for development, staging, and production environments.

### Environment Files Structure
```
src/environments/
├── environment.development.ts    (Staging/Development)
└── environment.ts                (Production)
```

### Environment Configurations

#### Development/Staging Environment (`environment.development.ts`)
```typescript
export const environment = {
  production: false,
  environment: 'staging',
  apiUrl: 'https://stage-gastcmsapi.medewerker.app/api/v1',
  enableDebug: true,
  logLevel: 'debug',
  timeout: 30000,
};
```

#### Production Environment (`environment.ts`)
```typescript
export const environment = {
  production: true,
  environment: 'production',
  apiUrl: 'https://prod-gastcmsapi.medewerker.app/api/v1',
  enableDebug: false,
  logLevel: 'error',
  timeout: 15000,
};
```

### Build Commands for Different Environments

#### For Staging/Development
```bash
# Development server (uses staging environment)
ng serve

# Build for staging (uses staging environment)
ng build
```

#### For Production
```bash
# Build for production (uses production environment)
ng build --prod

# Alternative production build command
ng build --configuration=production
```

### Environment-Specific Features

| Feature | Staging | Production |
|---------|---------|------------|
| **API Server** | `stage-gastcmsapi.medewerker.app` | `prod-gastcmsapi.medewerker.app` |
| **Debug Mode** | ✅ Enabled | ❌ Disabled |
| **Log Level** | `debug` | `error` |
| **Timeout** | 30 seconds | 15 seconds |
| **Production Flag** | `false` | `true` |

### Using Environment Variables in Components

All services automatically use the correct environment configuration:

```typescript
import { environment } from '../../../environments/environment';

// API calls automatically use the correct server
this.httpClient.get(`${environment.apiUrl}/polls`)
```

### Benefits of Environment Configuration

✅ **Environment Separation**: Different servers for staging and production  
✅ **Configuration Management**: Environment-specific settings (debug, logging, timeouts)  
✅ **Deployment Flexibility**: Easy switching between environments  
✅ **CI/CD Integration**: Different builds for different deployment stages  
✅ **Code Quality**: No hardcoded URLs or configuration values  

## Development Guidelines

### For New Features
- Implement in `angular20-dashboard/` repository
- Follow Angular 20 best practices
- Use standalone components where possible
- Implement proper TypeScript typing
- Follow the established folder structure
- **Always use environment configuration** instead of hardcoded values

### For Bug Fixes
- Fix in `angular20-dashboard/` for new features
- Fix in `cms_frontend_emplex/` only for critical production issues (if still deployed)

### Code Standards
- Use Angular 20 features (signals, standalone components, etc.)
- Follow Angular style guide
- Implement proper error handling
- Write unit tests for new components
- Use SCSS for styling with BEM methodology
- **Never hardcode API URLs or configuration values**
- **Always import and use environment configuration**

## Getting Started

### Prerequisites
- Node.js 18+ 
- Angular CLI 20+
- Git

### Installation
```bash
cd angular20-dashboard
npm install
```

### Development Server (Staging Environment)
```bash
ng serve
```
This will use the staging environment configuration.

### Build Commands

#### Staging Build
```bash
ng build
```
Uses `environment.development.ts` (staging configuration)

#### Production Build
```bash
ng build --prod
```
Uses `environment.ts` (production configuration)

## Important Notes

- **Never modify `cms_frontend_emplex/`** for new features
- All new development should happen in `angular20-dashboard/`
- Reference `cms_frontend_emplex/` only for understanding existing functionality
- The goal is to achieve feature parity while improving the user experience
- **Always use environment configuration** for API URLs and environment-specific settings
- This README should be updated as the migration progresses

## Contact

For questions about this migration or the Angular 20 Dashboard project, refer to this README first. This document contains all the context needed to understand the project structure and migration goals.
