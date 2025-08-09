import internal from "node:stream";

export type IsValidDropCallback = (
  droppedItem: TreeItem,
  dropHost: TreeItem
) => boolean;
export type CbStatusType = "true" | "false" | "indeterminate";

export interface Response {
  status: String;
  error: Object;
  data: Object;
  params: Object;
}

export interface TreeItem {
  [x: string]: any;
  tree_id?: any;
  p_role_id?: number;
  user_id?: string;
  id?: string;
  name: string;
  type: string;
  payload?: any;
  children?: TreeItem[];
  stats?: TreeItemState;
  // key: string;
}

export interface TreeItemState {
  getParent(childId: string): TreeItem | undefined;
  trackNode(childNode: TreeItem, parentNode: TreeItem | undefined): void;
  untrackNode(childNode: TreeItem): void;

  checkboxStatus?: CbStatusType;
}

export interface TreeItemEvents {
  onItemSelected(node: TreeItem): void;
  onItemAdded(target: TreeItem, sources: TreeItem[]): void;
  onFolderAdded(target: TreeItem, source: TreeItem): void;
  onRemoveItem(sources: TreeItem[]): void;

  ItemSelectedNotify(node: TreeItem): void;
  ItemAddedNotify(target: TreeItem, sources: TreeItem[]): void;
  FolderAddedNotify(target: TreeItem, source: TreeItem): void;
  RemoveItemNotify(sources: TreeItem[]): void;
}
