import Vue from "vue";
import * as VueGoogleMaps from "vue2-google-maps";

Vue.use(VueGoogleMaps, {
  load: {
    key: "AIzaSyDWl8NGSIvxTjKNLAboJkoKnlyOw9f2dy4",
    libraries: "places",
  },
});
