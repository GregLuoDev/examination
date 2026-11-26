import { contains } from "ramda";
import { PERMISSION_OPTIONS } from "@/components/Shared/ConstantItems.js";

export default {
  canDoTrialTest: (state, getters) => (testNo) => {
    if (!state.user) return false;
    if (!testNo) return true;

    if (getters.userPermission.canEditAll) return true;
    if (Number(testNo) < 10) testNo = "0" + testNo;
    testNo = "TT" + testNo;
    return contains(testNo, state.user.orders || "");
  },

  userPermission(state) {
    if (!state.user) return {};

    return {
      canEditAll: contains(
        PERMISSION_OPTIONS.EditAll.value,
        state.user.permission || ""
      ),
    };
  },
};
