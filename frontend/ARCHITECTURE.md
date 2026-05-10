# TalentAI - Hexagonal Architecture

This application follows **Hexagonal Architecture** (also known as Ports and Adapters pattern) to maintain clean separation of concerns and testability.

## Architecture Overview

```
src/
├── domain/                          # Core business logic (no dependencies)
│   ├── entities/                   # Business entities
│   │   ├── User.ts                # User, Candidate, Recruiter entities
│   │   ├── Job.ts                 # Job, JobApplication entities
│   │   ├── Message.ts             # Message, InterviewSlot entities
│   │   └── Notification.ts        # Notification entity
│   └── repositories/               # Repository interfaces (Ports)
│       ├── IAuthRepository.ts     # Authentication port
│       ├── IUserRepository.ts     # User management port
│       ├── IJobRepository.ts      # Job management port
│       ├── IMessageRepository.ts  # Messaging port
│       └── INotificationRepository.ts
│
├── application/                     # Application layer (use cases)
│   └── use-cases/
│       ├── auth/                  # Authentication use cases
│       │   ├── LoginUseCase.ts
│       │   ├── RegisterUseCase.ts
│       │   ├── LogoutUseCase.ts
│       │   └── GetCurrentUserUseCase.ts
│       ├── jobs/                  # Job-related use cases
│       │   ├── GetAllJobsUseCase.ts
│       │   ├── GetJobByIdUseCase.ts
│       │   ├── GetMatchingJobsUseCase.ts
│       │   └── CreateJobUseCase.ts
│       ├── applications/          # Application use cases
│       │   ├── GetCandidateApplicationsUseCase.ts
│       │   ├── ApplyToJobUseCase.ts
│       │   └── UpdateApplicationStatusUseCase.ts
│       ├── profile/               # Profile use cases
│       │   └── GetUserProfileUseCase.ts
│       ├── messages/              # Messaging use cases
│       │   └── GetUserMessagesUseCase.ts
│       └── notifications/         # Notification use cases
│           └── GetUserNotificationsUseCase.ts
│
├── infrastructure/                  # External adapters
│   ├── repositories/              # Repository implementations (Adapters)
│   │   └── InMemoryAuthRepository.ts
│   ├── data/                      # Mock data
│   │   └── mockData.ts
│   └── di/                        # Dependency injection
│       └── Container.ts           # DI container
│
└── presentation/                    # UI layer (previously src/app)
    ├── components/                # React components
    ├── pages/                     # Page components
    ├── hooks/                     # Custom React hooks
    │   └── useAuth.ts            # Authentication hook
    └── routes.ts                  # Routing configuration

```

## Layer Responsibilities

### 1. Domain Layer (Core)
- **Pure business logic** - no framework dependencies
- Defines entities (User, Job, Application, etc.)
- Defines repository interfaces (ports)
- No knowledge of UI, database, or external services

### 2. Application Layer
- **Use cases** - application-specific business rules
- Orchestrates domain entities
- Uses repository interfaces (dependency inversion)
- Independent of delivery mechanism (web, mobile, CLI)

### 3. Infrastructure Layer
- **Adapters** - implementations of repository interfaces
- Currently using **InMemory** implementations with mock data
- Can be replaced with real API clients without changing domain/application layers
- Dependency Injection container manages instances

### 4. Presentation Layer
- **React UI** - previously `src/app`
- Uses hooks to interact with use cases
- Renders UI based on application state
- No direct business logic

## Benefits

✅ **Testability** - Each layer can be tested independently
✅ **Maintainability** - Clear separation of concerns
✅ **Flexibility** - Easy to swap implementations (in-memory → API)
✅ **Independence** - Core business logic has zero dependencies
✅ **Scalability** - Add new features without affecting existing code

## Usage Example

### Before (old structure)
```typescript
// Login component with mixed concerns
function Login() {
  const [email, setEmail] = useState('');
  
  const handleLogin = () => {
    // Business logic mixed with UI
    if (email === 'user@example.com') {
      localStorage.setItem('user', email);
      navigate('/dashboard');
    }
  };
}
```

### After (hexagonal architecture)
```typescript
// Login component using use case
import { useAuth } from '../hooks/useAuth';

function Login() {
  const { login, loading } = useAuth();
  
  const handleLogin = async (credentials) => {
    // Business logic in use case, UI just calls it
    const session = await login(credentials);
    navigate(session.user.role === 'recruiter' ? '/recruiter/dashboard' : '/dashboard');
  };
}
```

## Migration Path

The current codebase has:
- ✅ Domain entities created
- ✅ Repository interfaces (ports) defined
- ✅ Core use cases implemented
- ✅ Infrastructure adapters (in-memory) created
- ✅ DI container setup
- ✅ Authentication hook created
- ⚠️ Presentation layer migration in progress

To complete the migration:
1. Move `src/app` → `src/presentation`
2. Update pages to use hooks
3. Create additional repositories as needed
4. Replace in-memory repos with real API clients when backend is ready

## Testing Strategy

```typescript
// Unit test for use case (no UI, no database)
test('LoginUseCase authenticates valid user', async () => {
  const mockRepo = new MockAuthRepository();
  const useCase = new LoginUseCase(mockRepo);
  
  const session = await useCase.execute({
    email: 'test@example.com',
    password: 'password123',
    role: 'candidate'
  });
  
  expect(session.user.email).toBe('test@example.com');
});
```

## Future Enhancements

- [ ] Add real API repository implementations
- [ ] Implement complete job repository
- [ ] Add domain events for cross-cutting concerns
- [ ] Implement CQRS pattern for complex queries
- [ ] Add GraphQL adapter layer
- [ ] Implement repository caching layer
