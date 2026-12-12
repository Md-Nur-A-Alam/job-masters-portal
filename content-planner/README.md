# Study planner source

One file per subject, run in file-name order. `npm run planner:build` (also run before dev/build) turns them into `src/data/planner.json`. Ticks are kept in the browser by topic and question id, so keep a topic title or question wording unchanged to keep its tick.

```
# id | Subject title | days
>> topics:os                    subject link: syllabus topic map (/topics/os)
>> bank:operating-system         subject link: MCQ bank topic
>> url:/dynamic/os | Label       any link
@1 Day label                     day marker (1..days)
! Topic title :: what to cover   must do   (+ should do, ~ good to do)
> learn:os/kernel                lecture + practice links for a topic in topic-list.json
> url:/dynamic/os#sec-os | Label
? [w] Question text              [w] written, [m] math/problem, [c] code, [v] viva, [q] MCQ fact
```
