# Hexagonal Architecture Implementation Guide

## 📐 What is Hexagonal Architecture?

Hexagonal Architecture (Ports and Adapters) organizes code to isolate the **core business logic** from external concerns like UI, databases, and APIs.

### Key Principle: Dependency Inversion

```
❌ Old way (dependencies point inward):
UI → Business Logic → Database

✅ Hexagonal way (business logic has no dependencies):
UI → [Business Logic] ← Database
     (uses interfaces)
```

## 🏗️ Structure

### Layer 1: Domain (Core) - `src/domain/`

**Pure business logic with ZERO dependencies**

```typescript
// src/domain/entities/User.ts
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'candidate' | 'recruiter';
}

// src/domain/repositories/IUserRepository.ts
export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  create(user: User): Promise<User>;
}
```

**Rules:**
- ✅ Define entities and business rules
- ✅ Define repository interfaces (ports)
- ❌ No imports from React, axios, localStorage, etc.
- ❌ No framework-specific code

### Layer 2: Application - `src/application/`

**Use cases that orchestrate business logic**

```typescript
// src/application/use-cases/auth/LoginUseCase.ts
export class LoginUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(credentials: LoginCredentials): Promise<AuthSession> {
    // Validate
    if (!credentials.email || !credentials.password) {
      throw new Error('Email and password required');
    }
    
    // Business logic
    return await this.authRepository.login(credentials);
  }
}
```

**Rules:**
- ✅ One use case per action
- ✅ Uses domain entities and repository interfaces
- ✅ Contains business rules
- ❌ No UI code
- ❌ No direct database/API calls

### Layer 3: Infrastructure - `src/infrastructure/`

**Implementations of repository interfaces (adapters)**

```typescript
// src/infrastructure/repositories/InMemoryAuthRepository.ts
export class InMemoryAuthRepository implements IAuthRepository {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    // Actual implementation (in-memory, API, database, etc.)
    const user = this.users.find(u => u.email === credentials.email);
    return { user, token: 'abc123', expiresAt: new Date() };
  }
}
```

**Rules:**
- ✅ Implements domain repository interfaces
- ✅ Handles external services (API, localStorage, etc.)
- ✅ Can be swapped without changing domain/application
- ❌ No business logic

### Layer 4: Presentation - `src/presentation/` (currently `src/app/`)

**React UI layer**

```typescript
// src/presentation/pages/Login.tsx
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const { login, loading } = useAuth();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const session = await login({ email, password, role });
    navigate(session.user.role === 'recruiter' ? '/recruiter/dashboard' : '/dashboard');
  };
  
  return <form onSubmit={handleSubmit}>...</form>;
}
```

**Rules:**
- ✅ Uses hooks to access use cases
- ✅ Handles UI interactions
- ✅ Renders components
- ❌ No direct business logic
- ❌ No direct repository access

## 🔌 Dependency Injection

**Container Pattern** - `src/infrastructure/di/Container.ts`

```typescript
export class Container {
  private static authRepository = new InMemoryAuthRepository();
  
  static getLoginUseCase(): LoginUseCase {
    return new LoginUseCase(this.authRepository);
  }
}
```

**Usage in React:**

```typescript
// src/presentation/hooks/useAuth.ts
export function useAuth() {
  const login = async (credentials) => {
    const loginUseCase = Container.getLoginUseCase();
    return await loginUseCase.execute(credentials);
  };
  
  return { login };
}
```

## 🎯 How to Add a New Feature

### Example: Add "Save Job" Feature

#### Step 1: Define Domain Entity
```typescript
// src/domain/entities/SavedJob.ts
export interface SavedJob {
  id: string;
  userId: string;
  jobId: string;
  savedAt: Date;
}
```

#### Step 2: Define Repository Interface (Port)
```typescript
// src/domain/repositories/ISavedJobRepository.ts
export interface ISavedJobRepository {
  save(userId: string, jobId: string): Promise<SavedJob>;
  findByUserId(userId: string): Promise<SavedJob[]>;
  delete(id: string): Promise<void>;
}
```

#### Step 3: Create Use Case
```typescript
// src/application/use-cases/jobs/SaveJobUseCase.ts
export class SaveJobUseCase {
  constructor(private savedJobRepository: ISavedJobRepository) {}
  
  async execute(userId: string, jobId: string): Promise<SavedJob> {
    return await this.savedJobRepository.save(userId, jobId);
  }
}
```

#### Step 4: Implement Repository (Adapter)
```typescript
// src/infrastructure/repositories/InMemorySavedJobRepository.ts
export class InMemorySavedJobRepository implements ISavedJobRepository {
  private savedJobs: SavedJob[] = [];
  
  async save(userId: string, jobId: string): Promise<SavedJob> {
    const savedJob: SavedJob = {
      id: `saved-${Date.now()}`,
      userId,
      jobId,
      savedAt: new Date(),
    };
    this.savedJobs.push(savedJob);
    return savedJob;
  }
  
  async findByUserId(userId: string): Promise<SavedJob[]> {
    return this.savedJobs.filter(sj => sj.userId === userId);
  }
  
  async delete(id: string): Promise<void> {
    this.savedJobs = this.savedJobs.filter(sj => sj.id !== id);
  }
}
```

#### Step 5: Add to DI Container
```typescript
// src/infrastructure/di/Container.ts
export class Container {
  private static savedJobRepository = new InMemorySavedJobRepository();
  
  static getSaveJobUseCase(): SaveJobUseCase {
    return new SaveJobUseCase(this.savedJobRepository);
  }
  
  static getGetSavedJobsUseCase(): GetSavedJobsUseCase {
    return new GetSavedJobsUseCase(this.savedJobRepository);
  }
}
```

#### Step 6: Create React Hook
```typescript
// src/presentation/hooks/useSavedJobs.ts
export function useSavedJobs() {
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  
  const saveJob = async (jobId: string) => {
    const useCase = Container.getSaveJobUseCase();
    const saved = await useCase.execute(currentUserId, jobId);
    setSavedJobs([...savedJobs, saved]);
  };
  
  return { savedJobs, saveJob };
}
```

#### Step 7: Use in Component
```typescript
// src/presentation/pages/JobDiscovery.tsx
export default function JobDiscovery() {
  const { saveJob } = useSavedJobs();
  
  return (
    <button onClick={() => saveJob(job.id)}>
      Save Job
    </button>
  );
}
```

## ✅ Benefits

### 1. **Testability**
```typescript
// Test use case without UI or database
test('SaveJobUseCase saves job', async () => {
  const mockRepo = new MockSavedJobRepository();
  const useCase = new SaveJobUseCase(mockRepo);
  
  const result = await useCase.execute('user-1', 'job-1');
  
  expect(result.userId).toBe('user-1');
  expect(result.jobId).toBe('job-1');
});
```

### 2. **Flexibility**
```typescript
// Easily swap implementations
class InMemorySavedJobRepository implements ISavedJobRepository { ... }
class ApiSavedJobRepository implements ISavedJobRepository { ... }
class LocalStorageSavedJobRepository implements ISavedJobRepository { ... }
```

### 3. **Maintainability**
- Business logic is isolated and easy to find
- Changes in one layer don't affect others
- Clear contracts between layers

## 🚀 Migration Status

### ✅ Completed
- [x] Domain entities (User, Job, Application, Message, Notification)
- [x] Repository interfaces (IAuth, IUser, IJob, etc.)
- [x] Core use cases (Login, Register, GetJobs, etc.)
- [x] Infrastructure adapters (InMemoryAuthRepository)
- [x] DI container
- [x] useAuth hook

### 🚧 In Progress
- [ ] Complete all repository implementations
- [ ] Create hooks for all features
- [ ] Move src/app → src/presentation
- [ ] Update all pages to use hooks

### 📋 TODO
- [ ] Replace InMemory repos with real API clients
- [ ] Add comprehensive unit tests
- [ ] Document all use cases
- [ ] Add domain events
- [ ] Implement CQRS if needed

## 📚 Further Reading

- [Hexagonal Architecture by Alistair Cockburn](https://alistair.cockburn.us/hexagonal-architecture/)
- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)
