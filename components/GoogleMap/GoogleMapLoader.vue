<template>
  <div>
    dddd
    <div
      ref="googleMap"
      style="width: 1600px; height: 800px;"
      class="google-map"
    >
      dfdfd
    </div>
    <template v-if="Boolean(google) && Boolean(map)">
      <slot :google="google" :map="map" />
    </template>
  </div>
</template>

<script>
import GoogleMapsApiLoader from "google-maps-api-loader";
import { mapMutations } from "vuex";
import { POINT_MARKER_ICON_CONFIG } from "./mapSettings";
import { map, find, propEq, indexOf, drop, split, forEach } from "ramda";

export default {
  props: {
    mapConfig: { type: Object, required: true },
    apiKey: { type: String, required: true },
  },

  data() {
    return {
      google: null,
      map: null,
      markers: [
        { id: "a", position: { lat: 3, lng: 101 } },
        { id: "b", position: { lat: 5, lng: 99 } },
        { id: "c", position: { lat: 6, lng: 97 } },
      ],
    };
  },

  mounted() {
    GoogleMapsApiLoader({
      apiKey: this.apiKey,
    })
      .then((data) => {
        this.google = data;
        this.map = new this.google.maps.Map(
          this.$refs.googleMap,
          this.mapConfig
        );

        var geocoder = new this.google.maps.Geocoder();
        geocoder.geocode(
          { address: "78-82 Jenkins Road, Carlingford NSW 2118" },
          function (results, status) {
            if (status == this.google.maps.GeocoderStatus.OK) {
              console.log("results[0]", results[0].geometry.location.lat());
              console.log("results[0]", results[0].geometry.location.lng());
            }
          }
        );

        forEach((marker) => {
          new this.google.maps.Marker({
            position: marker.position,
            marker: marker,
            map: this.map,
            icon: POINT_MARKER_ICON_CONFIG,
          });
        }, this.markers);
      })
      .catch((e) => {
        console.log("cannot load google", e);
        this.setErrorMessage(e.response ? e.response.data : e.message);
      });
  },

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
    }),
  },
};
</script>
