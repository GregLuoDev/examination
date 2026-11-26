<template>
  <client-only>
    <v-app id="app" v-resize="onResize" light>
      <v-card>
        <!-- clickedItem{{ clickedItem }} -->
        <!-- user{{ user }} -->
        <v-dialog
          v-if="user"
          v-model="showPaymentForm"
          max-width="800px"
          persistent
          @keydown.esc="setShowPaymentForm(false)"
        >
          <paymentForm :id="setNo" @hideDialog="setShowPaymentForm(false)" />
        </v-dialog>

        <v-dialog
          v-model="showMessageTable"
          max-width="100%"
          width="unset"
          @keydown.esc="showMessageTable = false"
        >
          <MessageTable @hideDialog="showMessageTable = false"></MessageTable>
        </v-dialog>

        <ProgressBarDialog />

        <SnackbarQueue
          :items="theSnackItems"
          top
          left
          @remove="removeSnackItem"
        ></SnackbarQueue>

        <PersonDialog
          v-if="editedItem && showPersonDialog"
          :item="editedItem"
          :edited-index="0"
          @hideDialog="showPersonDialog = false"
        ></PersonDialog>

        <ConfirmDialog />

        <v-app-bar dense dark :src="bannerImage" color="#43C0F6">
          <template #img="{ props }">
            <v-img
              v-bind="props"
              gradient="to top right, rgba(255,255,255,1), rgba(67,192,246,.6)"
            ></v-img>
          </template>
          <v-app-bar-nav-icon
            color="#F81B84"
            style="margin-left: -10px"
            @click.stop="drawer = !drawer"
          ></v-app-bar-nav-icon>

          <v-toolbar-title style="width: 100%">
            <v-row dense>
              <v-col cols="5">
                <v-btn text @click.stop="goto('/')">
                  <span
                    v-if="!$vuetify.breakpoint.mobile"
                    style="font-size: 30px; color: #312f52"
                  >
                    Trial Test and Practice
                  </span>
                  <span v-else style="font-size: 30px; color: #312f52">
                    Top Learning
                  </span>
                </v-btn>
              </v-col>
              <v-col cols="7">
                <span
                  v-if="$vuetify.breakpoint.lgAndUp"
                  style="color: #ff6c00; float: right; overflow: hidden"
                  class="shadow2"
                >
                  <RunningWords />
                </span>
              </v-col>
            </v-row>
          </v-toolbar-title>

          <v-spacer />
          <ScreenfullForElement element="app" />

          <template #extension>
            <v-btn text @click.stop="goto('/')">
              <span
                v-if="$vuetify.breakpoint.lgAndUp"
                style="color: #312f52; margin-left: 30px"
                class="text-h5"
              >
                Selective School Test Preparation
              </span>
              <!-- 
              <v-img
                v-if="!$vuetify.breakpoint.mobile"
                :src="require('@/assets/icon/TopLearning-icon.png')"
                width="95"
                style="top: -24px"
                aspect-ratio="1"
              ></v-img> -->
            </v-btn>

            <v-spacer />
            <span
              v-for="menu in menus.slice(0, 4)"
              :key="`${menu.name}-app-bar`"
            >
              <v-btn
                v-if="
                  menu.name === 'Login' || menu.name === 'Register'
                    ? !user
                    : !!user
                "
                text
                rounded
                :to="menu.link"
                active-class="custom-active-link"
                style="font-size: 1.3rem"
              >
                <v-icon>{{ menu.icon }}</v-icon>
                <span v-if="!$vuetify.breakpoint.xs" class="shadow">
                  {{ $t(menu.name) }}
                </span>
              </v-btn>
            </span>

            <span v-if="userPermission.canEditAll">
              <v-btn
                text
                rounded
                :to="menus[6].link"
                active-class="custom-active-link"
                style="font-size: 1.3rem"
              >
                <v-icon>{{ menus[6].icon }}</v-icon>
                <span v-if="!$vuetify.breakpoint.xs" class="shadow">
                  {{ $t(menus[6].name) }}
                </span>
              </v-btn>

              <v-btn
                text
                rounded
                :to="menus[7].link"
                active-class="custom-active-link"
                style="font-size: 1.3rem"
              >
                <v-icon>{{ menus[7].icon }}</v-icon>
                <span v-if="!$vuetify.breakpoint.xs" class="shadow">
                  {{ $t(menus[7].name) }}
                </span>
              </v-btn>
            </span>

            <v-badge
              :content="messagesCount ? messagesCount.length : null"
              :value="messagesCount ? messagesCount.length : null"
              color="green"
              overlap
              offset-x="30"
            >
              <v-btn
                v-if="!!user"
                text
                rounded
                :to="menus[4].link"
                active-class="custom-active-link"
                style="font-size: 1.3rem"
                @click="editItem()"
              >
                <v-icon>{{ menus[4].icon }}</v-icon>
                <span v-if="!$vuetify.breakpoint.xs" class="shadow">
                  {{ user.givenname.toUpperCase() }}
                </span>
              </v-btn>
            </v-badge>

            <v-btn
              v-if="!!user"
              text
              rounded
              :to="menus[5].link"
              active-class="custom-active-link"
              style="font-size: 1.3rem"
              @click.stop="logout"
            >
              <v-icon>{{ menus[5].icon }}</v-icon>
              <span v-if="!$vuetify.breakpoint.xs" class="shadow">
                {{ $t(menus[5].name) }}
              </span>
            </v-btn>
          </template>
        </v-app-bar>

        <v-sheet>
          <v-navigation-drawer
            v-model="drawer"
            style="margin-top: 60px; z-index: 222"
            temporary
            fixed
          >
            <v-list>
              <v-list-item
                v-if="!!user"
                :class="clickedItem === 0 ? 'custom-active-link' : ''"
                @click.stop="
                  clickedItem = 0;
                  goto(menus[0].link);
                "
              >
                <v-row>
                  <v-list-item-action>
                    <v-icon>{{ menus[0].icon }}</v-icon>
                  </v-list-item-action>
                  <v-list-item-content>
                    <v-list-item-title>
                      {{ $t(menus[0].name) }}
                    </v-list-item-title>
                  </v-list-item-content>
                </v-row>
              </v-list-item>

              <v-list-item
                v-if="!!user"
                :class="clickedItem === 1 ? 'custom-active-link' : ''"
                @click.stop="
                  clickedItem = 1;
                  goto(menus[1].link);
                "
              >
                <v-row>
                  <v-list-item-action>
                    <v-icon>{{ menus[1].icon }}</v-icon>
                  </v-list-item-action>
                  <v-list-item-content>
                    <v-list-item-title>
                      {{ $t(menus[1].name) }}
                    </v-list-item-title>
                  </v-list-item-content>
                </v-row>
              </v-list-item>

              <v-list-item
                v-if="!user"
                :class="clickedItem === 2 ? 'custom-active-link' : ''"
                @click.stop="
                  clickedItem = 2;
                  goto(menus[2].link);
                "
              >
                <v-row>
                  <v-list-item-action>
                    <v-icon>{{ menus[2].icon }}</v-icon>
                  </v-list-item-action>
                  <v-list-item-content>
                    <v-list-item-title>
                      {{ $t(menus[2].name) }}
                    </v-list-item-title>
                  </v-list-item-content>
                </v-row>
              </v-list-item>

              <v-list-item
                v-if="!user"
                :class="clickedItem === 3 ? 'custom-active-link' : ''"
                @click.stop="
                  clickedItem = 3;
                  goto(menus[3].link);
                "
              >
                <v-row>
                  <v-list-item-action>
                    <v-icon>{{ menus[3].icon }}</v-icon>
                  </v-list-item-action>
                  <v-list-item-content>
                    <v-list-item-title>
                      {{ $t(menus[3].name) }}
                    </v-list-item-title>
                  </v-list-item-content>
                </v-row>
              </v-list-item>

              <v-list-item
                v-if="!!user"
                :class="clickedItem === 4 ? 'custom-active-link' : ''"
                @click="
                  clickedItem = 4;
                  editItem();
                "
              >
                <v-row>
                  <v-list-item-action>
                    <v-icon>{{ menus[4].icon }}</v-icon>
                  </v-list-item-action>
                  <v-list-item-content>
                    <v-list-item-title v-text="user.givenname.toUpperCase()" />
                  </v-list-item-content>
                </v-row>
              </v-list-item>

              <v-list-item
                v-if="user"
                :class="clickedItem === 5 ? 'custom-active-link' : ''"
                @click.stop="logout"
              >
                <v-row>
                  <v-list-item-action>
                    <v-icon>{{ menus[5].icon }}</v-icon>
                  </v-list-item-action>
                  <v-list-item-content>
                    <v-list-item-title>
                      {{ $t(menus[5].name) }}
                    </v-list-item-title>
                  </v-list-item-content>
                </v-row>
              </v-list-item>
            </v-list>
          </v-navigation-drawer>

          <v-main>
            <!-- <transition name="slide-fade" mode="out-in"> -->
            <nuxt />
            <!-- </transition> -->
          </v-main>

          <v-footer padless color="#F2EEE2">
            <v-row v-if="windowSize.x < 600" justify="center" no-gutters>
              <v-col align-self="start" cols="12"
                >Improve your academic performace quickly</v-col
              >

              <!-- <v-col align-self="start" cols="12"
                >TopLearning@outlook.com.au</v-col
              > -->
            </v-row>

            <v-row v-if="windowSize.x >= 600" justify="center" no-gutters>
              <v-col align-self="start" cols="12" sm="12">
                <v-icon color="#F81B84">mdi-heart</v-icon>
                <a class="no-decoration" href="/">Online Test Platform:</a>
                The Best Platform for Selective School Test Preparation
              </v-col>

              <!-- <v-col align-self="start" cols="12" sm="4">
                <v-icon color="green">mdi-email</v-icon
                >TopLearning@outlook.com.au
              </v-col> -->
              <!-- <v-col align-self="start" cols="12" sm="2">
                <v-icon color="green">mdi-wechat</v-icon>加微信咨询
              </v-col> -->
            </v-row>
          </v-footer>
        </v-sheet>
      </v-card>
    </v-app>
  </client-only>
</template>

<script>
import { clone, isEmpty, filter } from "ramda";
import { mapState, mapGetters, mapMutations, mapActions } from "vuex";
import ConfirmDialog from "@/plugins/ConfirmDialog";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const { useMutations, useActions } = createNamespacedHelpers("projects"); // specific module name
import axios from "axios";
import { ref, computed, onMounted } from "@vue/composition-api";

export default {
  components: {
    PersonDialog: () => import("@/components/People/PersonDialog"),
    ConfirmDialog,
    SnackbarQueue: () => import("@/components/Shared/SnackbarQueue"),
    ScreenfullForElement: () =>
      import("@/components/Widgets/ScreenfullForElement"),
    ProgressBarDialog: () => import("@/components/Shared/ProgressBarDialog"),
    paymentForm: () => import("@/components/Payment/paymentForm"),
    MessageTable: () => import("@/components/Message/MessageTable"),
    RunningWords: () => import("@/components/Shared/RunningWords"),
  },

  data() {
    return {
      collapseOnScroll: true,
      isScrolling: false,
      bannerImage: null,
      clickedItem: -1,
      floatBtn: false,
      windowSize: {
        x: 0,
        y: 0,
      },

      menus: [
        {
          name: "Trial Test",
          icon: "mdi-layers",
          link: "/test",
        },
        {
          name: "Redo Wrong Questions",
          icon: " mdi-camera-iris",
          link: "/redo",
        },

        {
          name: "Login",
          icon: "mdi-login",
          link: "/login",
        },
        {
          name: "Register",
          icon: "mdi-account-plus",
          link: "/register",
        },
        {
          name: "Welcome",
          icon: "mdi-account",
          link: "/",
        },
        {
          name: "Logout",
          icon: "mdi-logout",
          link: "",
        },
        {
          name: "Questions",
          icon: "mdi-sitemap",
          link: "/questions",
        },
        {
          name: "Users",
          icon: "mdi-account-multiple",
          link: "/people",
        },
      ],

      drawer: false,
      showPersonDialog: false,
      editedItem: null,
      theSnackItems: [],
      showMessageTable: false,
    };
  },
  computed: {
    ...mapState({
      user: (state) => state.questions.user,
      setNo: (state) => state.questions.setNo,
      showPaymentForm: (state) => state.questions.showPaymentForm,
      SnackItems: (state) => state.questions.SnackItems,
      messages: (state) => state.questions.messages,
    }),
    ...mapGetters({
      userPermission: "questions/userPermission",
    }),

    messagesCount() {
      if (!this.user) return null;
      let newMessages = filter(
        (m) => !m.isRead && m.toId === this.user.id && m.questionId == null,
        this.messages
      );
      if (isEmpty(newMessages)) return null;
      else return newMessages;
    },
  },

  watch: {
    $route(route) {
      this.setClickedItem(route.name);
    },
    SnackItems(val) {
      this.theSnackItems = clone(val);
    },
  },

  created() {
    var num = 1 + Math.floor(Math.random() * 16); //1 + 0~15
    this.bannerImage = require("@/assets/pic/banners/sm/" + num + ".jpg");
  },

  mounted() {
    //console.log("user in default.vue", this.user);

    this.onResize();
    this.theSnack = this.snack;

    this.setClickedItem(this.$route.name);

    setTimeout(() => {
      if (this.user && !this.user.token) {
        this.getUserWithToken({ user: this.user });
      }

      if (this.user && this.user.token) {
        axios.defaults.headers.common["Authorization"] = this.user.token;
      }

      this.getCategories();
      if (this.user) {
        this.getMessages({
          userId: this.user.id,
        });
      }

      if (this.userPermission.canEditAll) this.getPeople();
    }, 1000);

    setInterval(() => {
      if (this.user) {
        this.getMessages({
          userId: this.user.id,
        });
      }
    }, 5 * 60 * 1000);
  },

  methods: {
    ...mapMutations({
      clearSnack: "questions/clearSnack",
      setWindowSize: "questions/setWindowSize",
      setErrorMessage: "questions/setErrorMessage",
      setUser: "questions/setUser",
      setInfoMessage: "questions/setInfoMessage",
      setQuestionById: "questions/setQuestionById",
      setShowPaymentForm: "questions/setShowPaymentForm",
    }),

    ...mapActions({
      getPeople: "questions/getPeople",
      getUserWithToken: "questions/getUserWithToken",
      getCategories: "questions/getCategories",
      getMessages: "questions/getMessages",
      updateMessage_isRead: "questions/updateMessage_isRead",
    }),

    setClickedItem(routeName) {
      switch (routeName) {
        case "test":
          this.clickedItem = 0;
          break;
        case "redo":
          this.clickedItem = 1;
          break;
        case "login":
          this.clickedItem = 2;
          break;
        case "register":
          this.clickedItem = 3;
          break;
      }
    },

    removeSnackItem(item) {
      const index = this.theSnackItems.findIndex(
        (snack) => snack.id === item.id
      );

      if (index !== -1) {
        this.theSnackItems.splice(index, 1);
        //if (item.messageId) this.updateMessage(item.messageId);
      }

      if (isEmpty(this.theSnackItems)) {
        this.clearSnack();
      }
    },

    editItem() {
      if (!this.user) return;
      this.editedItem = Object.assign({}, this.user);

      this.showPersonDialog = true;
    },

    onResize() {
      this.windowSize = {
        x: window.innerWidth,
        y: window.innerHeight,
      };
      this.setWindowSize(this.windowSize);
    },

    goto(link) {
      this.$router.push(link);
    },
    logout() {
      this.setUser(null);
      this.$router.push("/");
      this.clickedItem = -1;
    },
  },
};
</script>

<style lang="scss" scoped>
.custom-active-link {
  color: #f81b84 !important;

  i {
    color: #f81b84 !important;
  }

  .v-list-item__title {
    color: #f81b84 !important;
  }
}
</style>

<style lang="scss">
.v-btn {
  text-transform: none !important;
}

.v-pagination {
  width: 50% !important;
}
</style>

<style lang="stylus">
@import "../assets/stylus/main";
</style>
