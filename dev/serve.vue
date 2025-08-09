<script setup lang="ts">
import sample from "./tree.json";
import sample2 from "./tree.json";
import TheTreeView from "@/TheTreeView.vue";
import { ComponentInternalInstance, ref, unref, onMounted } from "vue";
import { TreeItem } from "@/types";
import TheTreeComp from "@/TheTreeComp.vue";

const itemstgt = ref(JSON.parse(JSON.stringify(sample)));
const itemssrc = ref(JSON.parse(JSON.stringify(sample2)));
const rulesData = ref();
const usersData = ref();
// return axios.get("/v1/get_roles_data");

const getDataFunction = async () => {
  let getData = await fetch(
    "http://daialab.co.kr:2002/v1/get_role_menu_mapping_data"
  );
  let jsonData = await getData.json();
  let data = jsonData.data;
  console.log(data);
  console.log(getData);
  console.log(jsonData);

  const createDataTree = (dbData) => {
    let rtnVal = {};
    let treeData: any[] = [];
    let rmmTempArr = [];
    let menuTempArr = [];
    let menuDir = {};
    // menuTreeData.forEach((x) => {
    //   menuDir[x.menu_id] = {
    //     ...x,
    //   };
    //   delete menuDir[x.menu_id]["key"];
    // });
    dbData.forEach((data) => {
      rtnVal[data.tree_id] = {
        name: data.roleNm ? data.roleNm : data.menuNm,

        ...data,
        children: [],
      };

      delete rtnVal[data.tree_id]["key"];
    });
    dbData.forEach((data) => {
      if (data.p_tree_id == 0) {
        treeData.push(rtnVal[data.tree_id]);
      } else {
        rtnVal[data.p_tree_id]?.children.push(rtnVal[data.tree_id]);
      }
    });
    return JSON.parse(JSON.stringify(treeData));
  };
  rulesData.value = createDataTree(data);
};
const getuserFunction = async () => {
  let getData = await fetch(
    "http://daialab.co.kr:2002/v1/get_role_user_mapping_data"
  );
  let jsonData = await getData.json();
  let data = jsonData.data;
  console.log(data);
  console.log(getData);
  console.log(jsonData);

  const createDataTree = (dbData) => {
    let rtnVal = {};
    let treeData: any[] = [];
    let rmmTempArr = [];
    let menuTempArr = [];
    let menuDir = {};
    // menuTreeData.forEach((x) => {
    //   menuDir[x.menu_id] = {
    //     ...x,
    //   };
    //   delete menuDir[x.menu_id]["key"];
    // });
    dbData.forEach((data) => {
      rtnVal[data.tree_id] = {
        name: data.roleNm ? data.roleNm : data.menuNm,

        ...data,
        children: [],
      };

      delete rtnVal[data.tree_id]["key"];
    });
    dbData.forEach((data) => {
      if (data.p_tree_id == 0) {
        treeData.push(rtnVal[data.tree_id]);
      } else {
        rtnVal[data.p_tree_id]?.children.push(rtnVal[data.tree_id]);
      }
    });

    return JSON.parse(JSON.stringify(treeData));
  };
  usersData.value = createDataTree(data);
};
onMounted(() => {
  getDataFunction();
  getuserFunction();
});
const canEdit = ref(true);
const expandAll = ref(true);
const removeTarget = ref();

const TreeCompSrc = ref<InstanceType<typeof TheTreeComp>>();
const TreeCompTgt = ref<InstanceType<typeof TheTreeComp>>();
const ShowNow = () => {
  // console.log("타겟:", TreeCompTgt.value?.GetSelectedTarget());
  // console.log("소스:",TreeCompSrc.value?.GetSelectedSource() );
  TreeCompTgt.value?.UpdateDataObject();
  console.log(TreeCompTgt.value?.GetDataObject());
};

const _data = {
  name: "GimaPei",
  age: 43,
};

const MakeFolder = () => {
  let newItem: TreeItem = {
    id: "",
    name: "신규폴더",
    p_role_id: 0,
    type: "folder",
  };

  const rtnVal = TreeCompTgt.value?.MakeFolder(TreeCompTgt, newItem);
};

const MakeItem = () => {
  console.log("MakeItem");
  let newItem: TreeItem = {
    user_id: "test",
    name: "test",
    role_id: "123",
    type: "item",
    payload: {},
  };

  let itemArr: any[] = [];
  itemArr.push(newItem);
  const rtnVal = TreeCompTgt.value?.MakeItem(TreeCompTgt, itemArr);
};

const MoveItem = () => {
  console.log("Inside MoveItem");
  const a = TreeCompTgt.value?.MoveItem(TreeCompTgt, TreeCompTgt);
  console.log(a);
  // TreeCompTgt.value?.MoveItem(TreeCompTgt, {});
};

const RemoveItem = () => {
  removeTarget.value = TreeCompTgt.value?.GetSelectedSource();

  TreeCompTgt.value?.RemoveItem(TreeCompTgt);
};
</script>
<template>
  <div>
    <input
      type="button"
      class="btn-margin1"
      @click="ShowNow"
      value="현재상태는"
    />
    <input
      type="button"
      class="btn-margin1"
      @click="MakeFolder"
      value="폴더생성"
    />
    <input
      type="button"
      class="btn-margin1"
      @click="MakeItem"
      value="아이템생성"
    />
    <input
      type="button"
      class="btn-margin1"
      @click="MoveItem"
      value="아이템이동"
    />
    <input
      type="button"
      class="btn-margin1"
      @click="RemoveItem"
      value="아이템삭제"
    />
  </div>
  <div class="samplelayout">
    <div style="border: 5px solid black">
      <TheTreeComp
        ref="TreeCompTgt"
        elementid="MainTree"
        :items="usersData"
        :canEdit="canEdit"
        :expandAll="expandAll"
        :removeTarget="removeTarget"
      >
      </TheTreeComp>
    </div>
    <div>&nbsp;</div>
    <div style="border: 5px solid black">
      <TheTreeComp
        ref="TreeCompSgt"
        elementid="GimaTree2"
        :items="rulesData"
        :canEdit="canEdit"
        :expandAll="expandAll"
        :removeTarget="removeTarget"
      >
      </TheTreeComp>
    </div>
  </div>
</template>
<style>
.samplelayout {
  display: flex;
  flex-direction: row;
}
</style>
