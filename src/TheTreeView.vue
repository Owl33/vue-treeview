<script lang="ts">
// lib
import { PropType, computed, defineComponent, ref, onMounted } from "vue";
import { v4 as uuidv4 } from "uuid";

// custom
import { TreeItem } from "./types";
import TheTreeItem from "./TheTreeItem.vue";

export default defineComponent({
  name: "TheTreeView",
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
    removeTarget: {
      type: Array,
    },
  },
  components: { TheTreeItem: TheTreeItem },
  emits: ["update:selectedRow"],
  setup(props, { attrs }) {
    const parent = computed<TreeItem>(() => attrs.parent as TreeItem);

    return {
      props,
      parent,
      uuidv4,
    };
  },
});
</script>
<template>
  <ul id="TheTreeView" class="tree-view item-node tree-ul">
    <li
      v-for="(treeItem, i, t) in items"
      class="tree-li"
      :elementid="elementid"
    >
      <TheTreeItem
        class="tree-item"
        :elementid="elementid"
        :item="treeItem"
        :canEdit="canEdit"
        :parent="parent"
        :removeTarget="removeTarget"
        :isNested="$attrs.isNested"
        :selectedRow="selectedRow"
        @update:selectedRow="$emit('update:selectedRow', $event)"
      >
        <!-- for Style -->
        <template v-slot:icon>
          <slot name="item-prepend-icon" v-bind="treeItem"></slot
        ></template>
        <template v-slot:prepend>
          <slot name="item-prepend" v-bind="treeItem"></slot
        ></template>
        <template v-slot:edit-button>
          <slot name="item-edit-button" v-bind="treeItem"></slot
        ></template>
      </TheTreeItem>
      <div
        v-if="treeItem.children && treeItem.children.length > 0"
        class="node-child"
        :class="{ displayNone: !expandAll }"
      >
        <TheTreeView
          :elementid="elementid"
          :items="treeItem.children"
          :canEdit="canEdit"
          :parent="treeItem"
          :removeTarget="removeTarget"
          :isNested="true"
          :expandAll="expandAll"
          :selectedRow="selectedRow"
          @update:selectedRow="$emit('update:selectedRow', $event)"
        >
          <template v-for="(_, slot) of $slots" v-slot:[slot]="props">
            <slot :name="slot" v-bind="props"></slot>
          </template>
        </TheTreeView>
      </div>
    </li>
  </ul>
</template>
<style lang="scss">
@import "./style.scss";
</style>
