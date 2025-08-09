import { CbStatusType } from "./../types";
import { TreeItem } from "@/types";

export function eventHandler() {
  const childParentLookUp: {
    [childItemKey: string | number]: TreeItem | undefined;
  } = {};
  const getParent = (childItemKey: string | number) =>
    childParentLookUp[childItemKey];
  const trackNode = (node: TreeItem, parentNode: TreeItem) =>
    (childParentLookUp[node.tree_id] = parentNode);
  const untrackNode = (node: TreeItem) =>
    delete childParentLookUp[node.tree_id];
  const checkboxStatus = "false" as CbStatusType;

  return {
    getParent,
    trackNode,
    untrackNode,
    childParentLookUp,
    checkboxStatus,
  };
}
