# Trail Day

Final Web Development Project by Dhariq Anvar J

- [Public GitHub repository](https://github.com/dhariqanvar-7/trail-day-internnova)
- [Live website on GitHub Pages](https://dhariqanvar-7.github.io/trail-day-internnova/)

## Objective and overview

Trail Day is a responsive walk planner that brings route browsing and scheduling into one page. The objective was to build a complete website that works on a phone, tablet, or desktop and responds to user actions without requiring a backend. The sample catalog includes six routes with different distances and difficulty levels. A visitor can compare them and keep a personal list of planned walks. The routes are fictional examples for the internship project.

## Main features

The catalog can be searched by route name or description and filtered by difficulty. Both filters work together, and the route count updates as the selection changes. Each card shows the distance and estimated walking time. Choosing a route opens a form for the date and an optional note. The form requires a date and prevents the same route from being scheduled twice on the same day. Saved walks appear in date order, and users can edit or remove them. The plan shows the number of walks and their combined estimated duration. It is stored in the current browser and can be used again after a reload.

## Technologies and workflow

Semantic HTML defines the navigation, catalog, form, and plan. The external stylesheet uses Flexbox to arrange links and buttons and CSS Grid to lay out the route cards. Media queries change the catalog from three columns to two and then to one. JavaScript stores routes and planned walks as arrays of objects. Functions render the page, event listeners handle input and form actions, and array methods find, filter, sort, and update records. I initialized the repository on the main branch, checked the working tree with git status, staged files with git add, and used git commit to record changes in meaningful steps. The history is visible with git log. The deployment workflow uses git push and GitHub Pages publishes the root of the main branch.

## Challenges and reflection

The main challenge was keeping the calendar plan consistent when a walk was edited or deleted. I gave each plan entry a unique ID and linked it to a route ID, so updates affect the intended entry even when the same route appears on different days. I also combined the search and difficulty checks in one filter so the visible list always reflects both controls. Testing in Chrome helped me check the form, duplicate prevention, saved plans, image loading, and layout changes. I learned how separating the data from the rendered list makes updates easier to follow. Future improvements could include route maps and an export option for saving a plan outside the browser.

## Website screenshots

![Desktop view of the route catalog](screenshots/desktop.png)

![Mobile view of the saved walk plan](screenshots/mobile-plan.png)
