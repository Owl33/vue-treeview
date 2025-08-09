<script lang="ts">
// lib
import {
  PropType,
  defineComponent,
  ref,
  nextTick,
  onMounted,
  onUnmounted,
  watch,
} from "vue";
import { v4 as uuidv4 } from "uuid";
import $ from "jquery";

// custom
import { TreeItem, Response } from "./types";
import { NotifyToParent, NotifyToChild } from "./composables/TreeHandler";
import { eventHandler } from "./composables/EventHandler";

import editButton from "./assets/edit-button.svg";

export default defineComponent({
  name: "TheTreeItem",
  inheritAttrs: true,
  props: {
    item: {
      type: Object as PropType<TreeItem>,
      required: true,
      default: () => {
        return [];
      },
    },
    elementid: {
      type: String,
      required: true,
    },
    parent: {
      type: Object as PropType<TreeItem>,
    },
    selectedRow: {
      type: Object as PropType<TreeItem>,
    },
    removeTarget: {
      type: Array,
    },
  },
  emits: ["update:selectedRow"],
  setup(props, { emit, attrs }) {
    const onGoingEdit = ref(false);
    const inRename = ref<HTMLInputElement>();
    const chevron = ref<HTMLSpanElement>();
    const checkbox = ref<HTMLInputElement>();
    let removeTarget = ref();

    onMounted(() => {
      props.item.id = props.item.id == undefined ? uuidv4() : props.item.id;
      props.item.stats = eventHandler();
      props.item.stats.trackNode(props.item, props.parent);
    });
    onUnmounted(() => {
      // props.item.stats?.untrackNode(props.item);
      //props.item이 마지막 length만 들어와서 언트랙 해결못함
    });

    const toggleExapnd = () => {
      chevron.value?.classList.toggle("rotate-90");
      const childs = $(`#${props.item.id}`).closest("li").find(".node-child");
      if (!childs || !childs[0]) return;
      childs[0].classList.toggle("displayNone");
    };

    const startEditing = function () {
      onGoingEdit.value = true;

      nextTick().then(() => {
        inRename.value?.focus();
        inRename.value?.select();
      });
    };

    const endEditing = function (item: any) {
      onGoingEdit.value = false;
      console.log(item);
    };

    const updateSelection = (_type: String): Response => {
      let rtnVal: Response = {
        status: "200",
        error: {},
        data: {},
        params: {},
      };
      console.log(props.item);
      if (_type === "checkbox") {
        // 자기 자신의 설정
        props.item.stats!.checkboxStatus =
          checkbox.value?.checked == true ? "true" : "false";

        NotifyToParent(props.item, props.parent);
        NotifyToChild(props.item);
      } else {
        const checkParent = props.item?.stats?.getParent(props.item.role_id);
        if (checkParent === undefined) {
          rtnVal.data = props.item;
          emit("update:selectedRow", rtnVal);
        } else {
          if (
            checkParent?.stats?.checkboxStatus == "false" ||
            checkParent?.stats?.checkboxStatus == "indeterminate"
          ) {
            if (
              props.item.stats?.checkboxStatus === "true" ||
              props.item.stats?.checkboxStatus === "indeterminate"
            ) {
              rtnVal.status = "400";
              rtnVal.error = "자기 자신은 선택 불가.";
              console.log(rtnVal);
              emit("update:selectedRow", rtnVal);
            } else {
              rtnVal.data = props.item;
              emit("update:selectedRow", rtnVal);
            }
          } else {
            rtnVal.status = "400";

            rtnVal.error = "부모가 체크 되어있는 경우 하위 항목은 선택 불가.";
            console.log(rtnVal);
            emit("update:selectedRow", rtnVal);
          }
        }
      }
      return rtnVal;
      // if (checkParent?.item_type == "folder") {
      //   checkParent.children?.forEach((element: any) => {
      //     console.log(element);
      //   });
      //   checkAll();
      // } else if (checkParent?.item_type == "item") {
      //   console.log("item");
      // } else {
      //   checkAll();
      //   console.log("최상위");
      // }
    };

    watch(
      () => props.item?.stats?.checkboxStatus,
      () => {
        if (!!props.item.stats == false) {
          props.item.stats = eventHandler();
          props.item.stats.trackNode(props.item, props.parent);
        } else {
          if (props.item.stats?.checkboxStatus == "indeterminate") {
            checkbox.value!.indeterminate = true;
          } else {
            checkbox.value!.indeterminate = false;
            checkbox.value!.checked =
              props.item.stats?.checkboxStatus == "true" ? true : false;
          }
        }
      }
    );

    return {
      chevron,
      checkbox,
      editButton,
      onGoingEdit,
      inRename,
      updateSelection,
      toggleExapnd,
      startEditing,
      endEditing,
    };
  },
});
</script>

<template>
  <div class="item-contents">
    <div class="tree-horizontal-dashes" v-if="$attrs.isNested" />
    <span
      class="chevron-right"
      :class="{ 'hide-chevron': !(item.children && item.children.length > 0) }"
      @click="toggleExapnd"
      ref="chevron"
    >
    </span>

    <div v-if="!onGoingEdit" class="item-detail">
      <input
        type="checkbox"
        ref="checkbox"
        class="item-checkbox"
        @change="updateSelection('checkbox')"
      />
      <div class="item-type"><slot name="icon"></slot></div>
      <div class="item-prepend"><slot name="prepend"></slot></div>
      <div
        class="item-text"
        :id="`${item.id}`"
        :key="`${item.tree_id}`"
        @click="updateSelection('row')"
      >
        <span>
          {{ `${item.name}` }}
        </span>
      </div>
      <div
        class="item-edit-button"
        v-if="
          ($attrs.canEdit &&
            elementid == 'MainTree' &&
            item.type == 'role' &&
            item.menu_id == undefined) ||
          ($attrs.canEdit &&
            elementid == 'MainTree' &&
            item.type == 'menu' &&
            !!item.stats?.getParent(item.tree_id)?.role_id == false)
        "
      >
        <img
          src="./assets/edit-btn.svg"
          height="20"
          width="20"
          @click="startEditing"
        />
      </div>
    </div>
    <div class="item-detail" v-else>
      <input
        ref="inRename"
        class="item-edit-input"
        type="input"
        v-model="item.name"
        v-on:keyup.enter="endEditing(item)"
        @focusout="endEditing"
      />
    </div>
  </div>
</template>
