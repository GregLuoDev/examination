import Vue from 'vue'
import Router from 'vue-router'
import { interopDefault } from './utils'
import scrollBehavior from './router.scrollBehavior.js'

const _5e140f37 = () => interopDefault(import('..\\pages\\login.vue' /* webpackChunkName: "pages/login" */))
const _1bb8f2b1 = () => interopDefault(import('..\\pages\\people.vue' /* webpackChunkName: "pages/people" */))
const _2f68041b = () => interopDefault(import('..\\pages\\questions.vue' /* webpackChunkName: "pages/questions" */))
const _5feef5c0 = () => interopDefault(import('..\\pages\\redo.vue' /* webpackChunkName: "pages/redo" */))
const _82b0ab76 = () => interopDefault(import('..\\pages\\register.vue' /* webpackChunkName: "pages/register" */))
const _8cabf498 = () => interopDefault(import('..\\pages\\test.vue' /* webpackChunkName: "pages/test" */))
const _d72727c0 = () => interopDefault(import('..\\pages\\index.vue' /* webpackChunkName: "pages/index" */))

// TODO: remove in Nuxt 3
const emptyFn = () => {}
const originalPush = Router.prototype.push
Router.prototype.push = function push (location, onComplete = emptyFn, onAbort) {
  return originalPush.call(this, location, onComplete, onAbort)
}

Vue.use(Router)

export const routerOptions = {
  mode: 'history',
  base: decodeURI('/'),
  linkActiveClass: 'nuxt-link-active',
  linkExactActiveClass: 'nuxt-link-exact-active',
  scrollBehavior,

  routes: [{
    path: "/login",
    component: _5e140f37,
    name: "login"
  }, {
    path: "/people",
    component: _1bb8f2b1,
    name: "people"
  }, {
    path: "/questions",
    component: _2f68041b,
    name: "questions"
  }, {
    path: "/redo",
    component: _5feef5c0,
    name: "redo"
  }, {
    path: "/register",
    component: _82b0ab76,
    name: "register"
  }, {
    path: "/test",
    component: _8cabf498,
    name: "test"
  }, {
    path: "/",
    component: _d72727c0,
    name: "index"
  }],

  fallback: false
}

export function createRouter () {
  return new Router(routerOptions)
}
