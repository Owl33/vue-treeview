<script lang="ts">
import $ from "jquery";
import TheTreeView from "@/TheTreeView.vue";
import { v4 as uuidv4 } from "uuid";
import {
  defineComponent,
  isProxy,
  isReactive,
  isRef,
  PropType,
  ref,
  unref,
  nextTick,
} from "vue";
import { TreeItem, Response } from "@/types";
import { GetCheckedItems, GetRemovedItems } from "./composables/TreeHandler";
import { createIfStatement } from "@vue/compiler-core";
import { eventHandler } from "./composables/EventHandler";
import * as _ from "lodash";
// var cloneDeep = require("lodash.clonedeep");
export default defineComponent({
  name: "TheTreeComp",
  props: {
    items: {
      type: Array as PropType<TreeItem[]>,
      required: true,
      default: () => {
        return [];
      },
    },

    elementid: {
      type: String,
      required: true,
    },
    canEdit: {
      type: Boolean,
    },
    expandAll: {
      type: Boolean,
    },
    selectedRow: {
      type: Object as PropType<TreeItem>,
    },
    parent: {
      type: Object as PropType<TreeItem>,
    },
    removeTarget: {
      type: Array,
    },
  },
  components: { TheTreeView },
  setup(props: any) {
    console.log(props.items);
    const TreeRef = ref<InstanceType<typeof TheTreeView>>();
    // target용
    const onGoingEdit = ref<boolean>();
    const currentSelectedItem = ref<TreeItem>();
    const selectTargetStatus = ref<any>({
      status: "200",
      error: "",
      params: {},
      data: [],
    });
    // Source용
    let previousSelectedItem: TreeItem | undefined = undefined;

    const ShowNow = () => {};

    // internal function
    const ClearSelectionStatus = function () {
      const selectedLis = document.querySelectorAll(
        `li[elementid='${TreeRef.value?.elementid}']`
      );

      let tempDiv;
      selectedLis.forEach((div) => {
        tempDiv = div.getElementsByClassName("item-selected");
        if (tempDiv && tempDiv[0]) tempDiv[0].classList.toggle("item-selected");
      });
    };

    const UpdateSelectionStatus = (data: any) => {
      currentSelectedItem.value = undefined;
      if (
        previousSelectedItem != undefined &&
        Object.keys(previousSelectedItem).length > 0 &&
        previousSelectedItem.id == data.data.id
      ) {
        ClearSelectionStatus();
        previousSelectedItem = undefined;
        currentSelectedItem.value = undefined;
      } else {
        ClearSelectionStatus();

        let selectedDIV = document.getElementById(data.data.id);
        if (selectedDIV) {
          selectedDIV?.classList.toggle("item-selected");
        }

        currentSelectedItem.value = data.data;
        selectTargetStatus.value = data;
        previousSelectedItem = unref(currentSelectedItem);
      }
    };
    const GetSelectTargetStatus = () => {
      return selectTargetStatus;
    };
    const GetSelectedTarget = () => {
      return currentSelectedItem;
    };

    const GetDataObject = () => {
      return props.items;
    };

    const UpdateDataObject = (): Response => {
      //각 컴포넌트에서 쓰기 때문에 안쓸거같음. 주석처리

      // let template = {
      //   role_id: "",
      //   p_role_id: "",
      //   name: "",
      //   payload: {},
      //   type: "",
      //   user_id: "",
      //   role_json: "",
      // };

      let rtnVal: Response = {
        status: "200",
        error: {},
        data: [],
        params: {},
      };

      // let roles: any;
      // let roleArr: any[] = [];

      // const child = (item: any) => {
      //   console.log("아이템", item);
      //   roles = JSON.parse(JSON.stringify(template));
      //   if (item.type === "role") {
      //     roles.role_id = item.tree_id;
      //     roles.p_role_id = item?.stats.getParent(item.role_id)?.role_id
      //       ? item?.stats.getParent(item.role_id).role_id
      //       : 0;
      //     roles.payload = item.payload;
      //   } else {
      //     roles.role_id = item?.stats.getParent(item.role_id).role_id;
      //     roles.user_id = item.user_id ? item.user_id : undefined;
      //     roles.role_json = item.role_json;
      //   }

      //   roles.type = item.type;
      //   roles.name = item.name;
      //   roles.stats = eventHandler();
      //   roleArr.push(roles);
      //   roleArr.sort((a, b) => {
      //     return a.role_id - b.role_id;
      //   });
      //   rtnVal.data = roleArr;

      //   if (item?.children?.length > 0) {
      //     item?.children.forEach((childItem: any) => {
      //       child(childItem);
      //     });
      //   }
      // };
      // props.items.forEach((element: any) => {
      //   child(element);
      // });

      // console.log("rtnVal", rtnVal);
      return rtnVal;
    };

    const GetSelectedSource = (): TreeItem[] => {
      return GetCheckedItems(props.items);
    };
    const inputEditEvent = () => {
      if (onGoingEdit.value === true) {
        onGoingEdit.value = false;
      } else {
        onGoingEdit.value = true;
      }
    };
    const MakeFolder = (TreeCompTgt: any, newFolder: TreeItem): Response => {
      // console.log("Inside MakeFolder", TreeCompTgt, newItem);
      let rtnVal: Response = {
        status: "200",
        error: {},
        data: [],
        params: {},
      };
      let target = TreeCompTgt.value?.GetSelectedTarget();
      // make id
      if (
        target.value?.type === "role" ||
        target.value?.type === "menu" ||
        !!target.value?.type === false
      ) {
        newFolder.id = uuidv4();

        newFolder.p_tree_id = !!target.value?.tree_id
          ? target.value?.tree_id
          : 0;

        // console.log(newItem.stats?.getParent());
        if (target.value == undefined) {
          TreeCompTgt.value.GetDataObject().push(newFolder);
        } else {
          if (!target.value.children) target.value.children = [...[newFolder]];
          else target.value.children.push(...[newFolder]);
        }
        rtnVal.status = "200";
        rtnVal.data = newFolder;
      } else {
        rtnVal.status = "400";
        rtnVal.error = "아이템이 아닌 폴더 선택";
      }
      console.log(rtnVal);
      return rtnVal;
    };

    const MakeItem = (TreeCompTgt: any, itemArr: any): Response => {
      console.log("Inside MakeItem");
      let rtnVal: Response = {
        status: "200",
        error: {},
        data: [],
        params: {},
      };
      let target = TreeCompTgt.value?.GetSelectedTarget();
      // make id
      let newItems: any[] = [];
      let newItem: any;
      itemArr?.forEach((element: any) => {
        newItem = JSON.parse(JSON.stringify(itemArr[0]));
        newItem.id = uuidv4();
        newItem.user_id = element.user_id;
        newItem.tree_id = element.user_id;
        newItem.p_tree_id = target.value.tree_id;
        newItems.push(newItem);
      });

      // if (target.value == undefined) {

      // TreeCompTgt.value.GetDataObject().push(item);
      // } else {
      // }
      // if (target.value.children) {

      //     target!.value!.children = [...[newItem]];

      //   } else {
      newItems.forEach((item: any) => {
        target!.value!.children.push(item);
      });
      // }
      rtnVal.status = "200";
      rtnVal.data = newItem;
      console.log(rtnVal);
      return rtnVal;
    };

    const MoveItem = (TreeCompTgt: any, TreeCompSrc: any): Response => {
      let target = TreeCompTgt.value?.GetSelectedTarget();
      let rtnVal: Response = {
        status: "200",
        error: {},
        data: [],
        params: {},
      };

      let source = TreeCompTgt.value
        ? (TreeCompTgt.value?.GetSelectedSource() as TreeItem[])
        : TreeCompTgt;
      source = _.cloneDeep(source);
      console.log(source);
      source.forEach((element: any) => {
        // if (element.type === "folder") {
        // element.p_role_id = target.value.role_id;
        // }
        // if (element.type === "item") {
        // element.p_role_id = target.value.role_id;
        // }
        target!.value!.children.push(element);
      });
      rtnVal.data = RemoveItem(TreeCompTgt);

      // if (target.value.data != undefined && !target.value.data!.children) {
      //   target!.value.data!.children = Array.isArray(source)
      //     ? [...source]
      //     : [...[source]];
      // } else {
      //   target!.value.data!.children.push(...source);
      // }
      // }
      // }
      // } else {
      //   rtnVal.status = "400";
      //   rtnVal.error = "아이템이 아닌 폴더 선택";
      // }
      return rtnVal;
    };

    const RemoveItem = (TreeCompTgt: any): Response => {
      let rtnVal: Response = {
        status: "200",
        error: {},
        data: [],
        params: {},
      };

      const removeTarget = GetRemovedItems(
        TreeCompTgt,
        TreeCompTgt.value.GetSelectedSource()
      );
      console.log("리무브아이템", removeTarget);
      if (removeTarget.length === 0) {
        rtnVal.status = "400";
      } else {
        rtnVal.data = removeTarget;
      }

      // TargetData.value =  rst;
      return rtnVal;
    };

    return {
      TreeRef,
      currentSelectedItem,
      onGoingEdit,
      inputEditEvent,
      UpdateSelectionStatus,
      GetSelectTargetStatus,
      ShowNow,
      GetDataObject,
      UpdateDataObject,
      GetSelectedTarget,
      GetSelectedSource,
      MakeFolder,
      MakeItem,
      MoveItem,
      RemoveItem,
    };
  },
});
</script>
<template>
  <div class="tree-comp">
    <TheTreeView
      ref="TreeRef"
      :elementid="elementid"
      :items="items"
      :canEdit="canEdit"
      :expandAll="expandAll"
      :removeTarget="removeTarget"
      :onGoingEdit="onGoingEdit"
      @update:onGoingEdit="inputEditEvent"
      v-model:selectedRow="currentSelectedItem"
      @update:selectedRow="UpdateSelectionStatus"
    >
      <template v-slot:item-prepend-icon="treeItem">
        <img
          src="./assets/folder-mdi.svg"
          alt="folder"
          v-if="treeItem.type === 'role'"
          height="20"
          width="20"
        />

        <img
          src="./assets/user.svg"
          v-if="treeItem.type === 'user'"
          height="20"
          width="20"
        />
        <img
          src="./assets/menu.svg"
          v-if="treeItem.type === 'menu'"
          height="20"
          width="20"
        />
        <img
          src="./assets/view.svg"
          v-if="treeItem.type === 'view'"
          height="20"
          width="20"
        />
        <img
          src="./assets/function.svg"
          v-if="treeItem.type === 'function'"
          height="20"
          width="20"
        />
      </template>

      <!-- <template v-slot:item-prepend="treeItem">
        {{ treeItem.role_id }}
      </template> -->
    </TheTreeView>
  </div>
</template>

<style lang="scss">
.btn-margin1 {
  margin: 0.2em;
}
</style>
<!--  -->
