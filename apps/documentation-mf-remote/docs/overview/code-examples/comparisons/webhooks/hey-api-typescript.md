```typescript
export type Webhooks = OnPetAdoptedWebhookRequest;

export type Adoption = {
    petId: string;
    adoptedAt: string;
};

export type Receipt = {
    id: string;
};

export type OnPetAdoptedWebhookPayload = Adoption;

export type OnPetAdoptedWebhookRequest = {
    body: OnPetAdoptedWebhookPayload;
    key: 'petAdopted';
    path?: never;
    query?: never;
};
```
