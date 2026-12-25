```text
digraph Codegena {
  "get-pet" [label="get-pet", shape=folder];
  "get-pet/pet.ts" [label="get-pet/pet.ts", shape=note];
  "get-pet/pet.ts::Pet" [label="Pet", shape=ellipse];
  "get-pet/pet.ts" -> "get-pet/pet.ts::Pet" [label="declares", style=dashed];
  "get-pet/response-get-pet.ts" -> "get-pet/pet.ts" [label="import"];
}
```
