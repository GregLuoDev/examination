import Vue from 'vue';
import GMap from "D:\\66事业\\01 Examination\\code\\node_modules\\nuxt-gmaps\\components\\GMap.vue";
import GMapMarker from "D:\\66事业\\01 Examination\\code\\node_modules\\nuxt-gmaps\\components\\GMapMarker.vue";
import GMapCircle from "D:\\66事业\\01 Examination\\code\\node_modules\\nuxt-gmaps\\components\\GMapCircle.vue";
import GMapInfoWindow from "D:\\66事业\\01 Examination\\code\\node_modules\\nuxt-gmaps\\components\\GMapInfoWindow.vue";
export default(context, inject) =>{
  Vue.component('GMap', GMap);
  Vue.component('GMapMarker', GMapMarker);
  Vue.component('GMapCircle', GMapCircle);
  Vue.component('GMapInfoWindow', GMapInfoWindow);
  inject('GMaps', {apiKey: "AIzaSyDWl8NGSIvxTjKNLAboJkoKnlyOw9f2dy4", loaded: false, libraries: undefined})
}