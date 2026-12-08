## Software engineering essentials

Common topics: **SDLC models, requirements, design, testing types, UML, maintenance, project management**.
(এসডিএলসি মডেল, রিকোয়ারমেন্ট, ডিজাইন, টেস্টিং, ইউএমএল ও মেইনটেন্যান্স থেকে প্রশ্ন আসে।)

## SDLC phases

1. Requirement analysis (feasibility study, SRS document)
2. Design (architecture, database, UI)
3. Implementation / coding
4. Testing
5. Deployment
6. Maintenance

## Process models

| Model | Key idea |
|---|---|
| **Waterfall** | Linear phases, no going back; good for fixed requirements |
| **Prototype** | Build a quick sample to clarify requirements |
| **Spiral** | Iterative with **risk analysis** in each loop |
| **Incremental / Iterative** | Deliver in small usable parts |
| **V-model** | Each development phase has a matching test phase |
| **Agile** | Short sprints, customer collaboration, change welcome (Scrum, XP, Kanban) |
| RAD | Rapid development with reusable components |

- **Scrum roles**: Product Owner, Scrum Master, Development Team; work is done in **sprints** (1-4 weeks).
- Agile manifesto: individuals and interactions over processes; working software over documentation.

## Requirements and design

- **Functional** requirements say what the system does; **non-functional** say how well (speed, security, usability).
- **SRS** = Software Requirements Specification.
- Good design: **high cohesion, low coupling**.
- **UML** diagrams: use case, class, sequence, activity, state, component. **DFD** shows data flow; **ERD** shows entities and relations.

## Testing

| Type | Meaning |
|---|---|
| Unit | Single module |
| Integration | Modules together |
| System | Whole system against requirements |
| Acceptance (UAT) | Customer validates |
| **Black-box** | Test inputs/outputs without code |
| **White-box** | Test internal logic and paths |
| Regression | Re-test after changes |
| Alpha / Beta | Alpha at developer site, beta at user site |

- **Verification**: "are we building the product right?" **Validation**: "are we building the right product?"
- A **bug** is a defect in code; a **failure** is wrong behaviour seen at run time.

## Maintenance and management

- Maintenance types: corrective, adaptive, perfective, preventive.
- **CASE** tools assist development. **Version control**: Git. **Gantt chart** shows schedule; **PERT/CPM** find the critical path.
- **COCOMO** estimates effort and cost.
