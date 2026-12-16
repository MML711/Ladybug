/*!

=========================================================
* Argon Dashboard React - v1.2.3
=========================================================

* Product Page: https://www.creative-tim.com/product/argon-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)
* Licensed under MIT (https://github.com/creativetimofficial/argon-dashboard-react/blob/master/LICENSE.md)

* Coded by Creative Tim

=========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

*/
import Index from "views/Index.js";
import Profile from "views/Profile.js";
import Register from "views/Register.js";
import Login from "views/Login.js";
import Tickets from "views/Tickets";
import Administration from "views/Administration";
import Project from "views/Project";

// layout "auth": the signed-out pages, under /auth.
// layout "app": the signed-in pages. Every role uses the same URLs; the sidebar
// only lists the pages a role can use (display), and adminOnly pages send
// everyone else to the dashboard. The API enforces the real permissions.
var routes = [
  {
    path: "/login",
    name: "Login",
    icon: "ni ni-key-25 text-info",
    component: Login,
    layout: "auth",
  },
  {
    path: "/register",
    name: "Register",
    icon: "ni ni-circle-08 text-pink",
    component: Register,
    layout: "auth",
  },
  {
    path: "/index",
    name: "Dashboard",
    icon: "ni ni-tv-2 text-primary",
    component: Index,
    layout: "app",
    display: true,
  },
  {
    path: "/administration",
    name: "Administration",
    icon: "ni ni-collection text-red",
    component: Administration,
    layout: "app",
    display: true,
    adminOnly: true,
  },
  {
    path: "/tickets",
    name: "Tickets",
    icon: "ni ni-single-copy-04 text-teal",
    component: Tickets,
    layout: "app",
    display: true,
  },
  {
    path: "/user-profile",
    name: "User Profile",
    icon: "ni ni-single-02 text-yellow",
    component: Profile,
    layout: "app",
    display: true,
  },
  {
    path: "/project/:id",
    name: "Project",
    icon: "ni ni-archive-2 text-orange",
    component: Project,
    layout: "app",
    display: false,
  },
];
export default routes;
