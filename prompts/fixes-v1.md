## Fixes v1
  1. public users should not see admin login
  2. shouldnt be single page
### `/`
  List of events
### `1/event/:eventId`
 1. single event view - list of questions
 2. add questions
 3. toggle Default/Presentation
  ```
  // Condition
  if mode === 'default'
    // simply display list of questions
      if item is clicked from the list
        // show full screen the page with slider question with next/prev toggle but selecting the clicked item as the selected slider
  else if mode === 'presentation'
    // show full screen the page with slider question with next/prev toggle
  ```
