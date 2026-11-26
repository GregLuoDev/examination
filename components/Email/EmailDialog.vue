<template>
  <div>
    <v-dialog
      v-model="show"
      fullscreen
      persistent
      @keydown.esc="$emit('hideDialog')"
    >
      <ValidationObserver v-slot="{ changed }">
        <v-form v-model="isValid">
          <v-card>
            <v-card-title>
              <span class="headline">Send Email</span>

              <v-btn
                icon
                color="secondary"
                class="ml-9"
                :disabled="
                  !isValid || !changed || !content || content == '<p></p>'
                "
                @click="confirmToSendEmail"
              >
                <v-icon>mdi-send</v-icon>
              </v-btn>
              <v-spacer />

              <v-btn icon color="error" @click="$emit('hideDialog')">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>

            <v-card-text>
              <!-- content{{ content }} -->
              <v-row dense>
                <v-col cols="12" sm="12">
                  <ValidationProvider>
                    <PeopleCombobox
                      v-model="sendEmailTo"
                      :people-list="relativePeople"
                      label="Send Email To *"
                      @change="onChangeSendEmailTo"
                    />
                  </ValidationProvider>
                </v-col>

                <v-col cols="12" sm="12">
                  <ValidationProvider>
                    <PeopleCombobox
                      v-model="ccEmailTo"
                      :people-list="relativePeople"
                      label="CC"
                    />
                  </ValidationProvider>
                </v-col>

                <v-col cols="12" sm="12">
                  <ValidationProvider>
                    <PeopleCombobox
                      v-model="bccEmailTo"
                      :people-list="relativePeople"
                      label="BCC"
                    />
                  </ValidationProvider>
                </v-col>

                <v-col cols="12" sm="1">
                  <ValidationProvider>
                    <v-select
                      v-model="emailFor"
                      dense
                      clearable
                      :items="SubjectItems"
                      label="For *"
                      :rules="[(v) => !!v || 'This is required']"
                      hide-selected
                      @change="onChangeSubject"
                    ></v-select>
                  </ValidationProvider>
                </v-col>
                <v-col cols="12" sm="11">
                  <ValidationProvider>
                    <v-text-field
                      v-model="subject"
                      dense
                      clearable
                      label="Subject *"
                      :rules="[(v) => !!v || 'This is required']"
                    ></v-text-field>
                  </ValidationProvider>
                </v-col>
                <v-col cols="12" sm="12">
                  Content *
                  <ValidationProvider>
                    <Editor :key="editorKey" ref="editor" v-model="content" />
                  </ValidationProvider>
                </v-col>
                <v-col cols="12" sm="12">
                  Select files to attach
                  <ValidationProvider>
                    <DocumentTable v-model="selectedFiles"></DocumentTable>
                  </ValidationProvider>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-form>
      </ValidationObserver>
    </v-dialog>
  </div>
</template>

<script>
import {
  map,
  uniq,
  filter,
  find,
  propEq,
  forEach,
  isNil,
  isEmpty,
  contains,
  values,
  pluck,
} from "ramda";

import { SUBJECT_ITEMS } from "../Shared/ConstantItems.js";
import { mapState, mapGetters, mapMutations, mapActions } from "vuex";
import { ValidationProvider, ValidationObserver, extend } from "vee-validate";
import { required } from "vee-validate/dist/rules";
extend("required", {
  ...required,
  message: "This field is required",
});
import moment from "moment";
import axios from "axios";

export default {
  components: {
    Editor: () => import("@/components/Editor/Editor"),
    ValidationProvider,
    ValidationObserver,
    DocumentTable: () => import("@/components/Document/DocumentTable"),
    PeopleCombobox: () => import("@/components/Shared/PeopleCombobox"),
  },
  props: ["selectedQuotations"],
  data: function () {
    return {
      isValid: true,
      show: true,

      sendEmailTo: null,
      ccEmailTo: null,
      bccEmailTo: null,
      emailFor: null,
      subject: null,
      content: "",
      selectedFiles: [],

      PeopleItems: [],

      SubjectItems: values(SUBJECT_ITEMS),

      item: null,
      editorKey: 0,
      isOrdering: false,
      emailPdfObject: null,
    };
  },
  watch: {},
  mounted() {
    let supplierIds = pluck("supplierId", this.selectedQuotations);
    this.sendEmailTo = uniq(supplierIds);

    let peopleInCCOfEmail = filter(
      (p) => (p.permission ? contains("InCCOfEmail", p.permission) : false),
      this.people
    );
    this.ccEmailTo = map((p) => p.id, peopleInCCOfEmail);

    this.setContent(this.selectedQuotations);
  },

  computed: {
    ...mapState({
      project: (state) => state.questions.project,
      people: (state) => state.questions.people,
      fileList: (state) => state.questions.fileList,
    }),
    ...mapGetters({
      quotationsOfQuestion: "questions/quotationsOfQuestion",
      orderNo: "questions/orderNo",
      relativePeople: "questions/relativePeople",
    }),

    peopleNameInEmailTo() {
      let peopleInEmailTo = filter(
        (p) => this.sendEmailTo?.includes(p.id),
        this.people
      );
      let peopleNames = map((p) => {
        var name = "";
        if (p.givenname) name += p.givenname + " ";
        if (p.surname) name += p.surname;
        if (!name) name += p.company;
        return name;
      }, peopleInEmailTo);
      return peopleNames.join(", ");
    },
  },

  methods: {
    ...mapMutations({
      setInfoMessage: "questions/setInfoMessage",
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      deleteFile: "questions/deleteFile",
      updateQuotation_status: "questions/updateQuotation_status",
      sendEmail: "questions/sendEmail",
      getFileList: "questions/getFileList",
    }),

    onChangeSubject(value) {
      this.isOrdering = false;
      switch (value) {
        case SUBJECT_ITEMS.Order:
          this.isOrdering = true;
          this.subject = `Order Number ${this.orderNo} from Innokit`;
          break;
        case SUBJECT_ITEMS.Quotation:
          this.subject =
            "Request of quotation" +
            (this.project ? " - " + this.project.projectNo : "");
          break;
        case SUBJECT_ITEMS.Enquery:
          this.subject = "Enquery from Innokit";
          break;
      }

      this.setContent(this.selectedQuotations);
    },

    setContent(quotations) {
      var quoText = `Dear ${this.peopleNameInEmailTo},<br><br>`;
      if (this.emailFor) {
        quoText += `May I place an ${this.emailFor?.toUpperCase()} for below items ASAP.&nbsp; Please find the details on attached pdf.`;
      }
      quoText += ` Your continuously support is highly appreciated!.<br>`;
      quoText += ` <table id="myTable"> 
        <tr>
          <th>Material</th>
          <th>Material No</th>
          <th>Type</th>
          <th>Category</th>
          <th>Quantity</th>
        </tr>
      `;

      forEach((q) => {
        quoText += `
          <tr>
            <td>
                  ${q.Material}
            </td> 
            <td>
                  ${q.note}
            </td> 
            <td>
                  ${q.type}
            </td>         
            <td>
                  ${q.category}
            </td> 
            <td>
                  ${q.buyingQty}
            </td>                   
          </tr>
        `;
      }, quotations);

      quoText += `</table><br>`;

      quoText += `
If any question about the order, please contact Ting Wu as 0433231368 or email greg.luo@outlook.com. <br>
for payment issues, please contact Edward as 0424023832 or email edward.liang@innokit.com.au. <br><br>

Regards,<br>
 
<b>Ting Wu</b><br>
Operation Director<br>
0433 231 368<br>
Innokit Pty. Ltd.<br>
3/167 Magowar Road Girraween NSW 2145<br>
greg.luo@outlook.com
`;
      this.content = quoText;
      this.editorKey += 1;
    },

    onChangeSendEmailTo() {
      if (isEmpty(this.selectedQuotations) || isNil(this.selectedQuotations)) {
        let sendEmailToIds = map((s) => s.id, this.sendEmailTo);
        let quotationsForPerson = this.quotationsOfQuestion.filter(
          (x) =>
            sendEmailToIds.includes(x.supplierId) ||
            sendEmailToIds.includes(x.subContractorId)
        );
        this.setContent(quotationsForPerson);
      }
    },

    changeStatusOfQuotations() {
      var ids = map((q) => {
        return q.id;
      }, this.selectedQuotations);

      this.updateQuotation_status({
        ids: ids.join(","),
        orderNo: this.orderNo,
      })
        .then(() => {
          this.$emit("hideDialog");
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    },

    getMailString(peopleList) {
      if (isEmpty(peopleList) || isNil(peopleList)) return "";
      var mailString = "";
      forEach((idOrObjectOrEmail) => {
        if (typeof idOrObjectOrEmail === "object") {
          if (idOrObjectOrEmail.email) {
            if (mailString) mailString += ",";
            mailString += idOrObjectOrEmail.email;
          }
        } else if (typeof idOrObjectOrEmail === "string") {
          //is email address
          if (mailString) mailString += ",";
          mailString += idOrObjectOrEmail;
        } else {
          //is id
          var person = find(propEq("id", idOrObjectOrEmail), this.people);
          if (person.email) {
            if (mailString) mailString += ",";
            mailString += person.email;
          }
        }
      }, peopleList);
      return mailString;
    },

    confirmToSendEmail() {
      var mailString = this.getMailString(this.sendEmailTo);
      var ccString = this.getMailString(this.ccEmailTo);
      var bccString = this.getMailString(this.bccEmailTo);

      if (!mailString && !ccString && !bccString) {
        this.setErrorMessage("No email address");
      } else {
        this.$confirm(
          `Are you sure to send Order Request email to ${mailString}?`
        ).then(() => {
          //generate Email Pdf
          var nowString = moment().format("YYYY-MM-DD_HH-mm-ss");
          var fileName = this.subject + "-" + nowString + ".pdf";
          var dir = this.project.id + "/1/Email";
          var content = this.content;

          let params = { fileName, dir, content };

          axios
            .post("/api/generatePdf", params)
            .then(() => {
              var filename = fileName;
              var path = "./static/Documents/" + dir + "/" + filename;

              this.emailPdfObject = { filename, path };
              this.getFileList();
              this.sendingEmail(mailString, ccString, bccString);
            })
            .catch((e) => {
              this.setErrorMessage(e.response ? e.response.data : e.message);
            });
        });
      }

      if (
        !isEmpty(this.selectedQuotations) &&
        !isNil(this.selectedQuotations)
      ) {
        if (this.isOrdering) {
          this.$confirm(
            `Do you want to change these selections' status to "Ordered"?`
          ).then((res) => {
            if (res) {
              this.changeStatusOfQuotations();
            }
          });
        }
      }

      this.$emit("hideDialog");
    },

    sendingEmail(mailString, ccString, bccString) {
      let subject = this.subject;
      const htmlToText = require("html-to-text");
      let msg = htmlToText.fromString(this.content, {
        wordwrap: false,
        tables: true,
      });
      //console.log(msg);

      let attachments = map((file) => {
        var filename = file.name;
        var path = "./static/Documents/" + file.src;
        return { filename, path };
      }, this.selectedFiles);

      if (this.emailPdfObject) {
        attachments.push(this.emailPdfObject);
      }
      let params = {
        email: mailString,
        cc: ccString,
        bcc: bccString,
        subject,
        msg,
        attachments,
      };

      this.sendEmail(params)
        .then((res) => {
          //console.log("send email response:", res.data);
          this.setInfoMessage(res.data ? res.data : res.toString());
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    },
  },
};
</script>
