import { TreeItem } from "@/types";
import { importSpecifier } from "@babel/types";

export const NotifyToParent = (
  item: TreeItem,
  parent: TreeItem | undefined
): void => {
  // console.log("이벤트 자신 =>", item);
  // console.log('아빠 =>', item.stats?.getParent(item.id));

  if (!item || parent == undefined) return;

  const isEveryChildChecked = parent.children?.every(
    (child) => child.stats?.checkboxStatus == "true"
  );
  const hasIntermediate = parent.children?.some(
    (child) => child.stats?.checkboxStatus == "indeterminate"
  );
  const hasAnUncheckedChild = parent.children?.some(
    (child) =>
      child.stats?.checkboxStatus == "false" || !child.stats?.checkboxStatus
  );
  const hasACheckedChild = parent.children?.some(
    (child) => child.stats?.checkboxStatus == "true"
  );
  // if (isEveryChildChecked) {
  //   // parent.stats!.checkboxStatus = "true";
  // }
  // console.log(hasIntermediate);

  if (hasIntermediate || (hasAnUncheckedChild && hasACheckedChild == true)) {
    parent.stats!.checkboxStatus = "indeterminate";
  } else if (hasACheckedChild === true) {
    parent.stats!.checkboxStatus = "indeterminate";
  } else {
    parent.stats!.checkboxStatus = "false";
  }

  NotifyToParent(parent, parent.stats?.getParent(parent.tree_id));
};

export const NotifyToChild = (item: TreeItem): void => {
  item.children?.forEach((child) => {
    child.stats!.checkboxStatus = item.stats?.checkboxStatus;
    NotifyToChild(child);
  });
};

export const GetCheckedItems = (items: TreeItem[]): TreeItem[] => {
  let rtnVal: TreeItem[] = [];
  const stripItem = (item: TreeItem) => {
    if (item.stats?.checkboxStatus == "true") {
      rtnVal.push(item);
    }

    if (
      item.stats?.checkboxStatus != "true" &&
      item.children &&
      item.children?.length > 0
    ) {
      for (let i = 0; i < item.children.length; i++) {
        stripItem(item.children[i]);
      }
    }
  };

  items.forEach((element) => {
    stripItem(element);
  });

  return rtnVal;
};

export const GetRemovedItems = (
  TreeCompTgt: any,
  items: TreeItem[]
): TreeItem[] => {
  let deleteTargetItem: TreeItem[] = [];
  const movetarget = TreeCompTgt.value.GetSelectedSource();
  const checkboxReset = (data: any) => {
    data.forEach((x: any) => {
      if (x.children) {
        checkboxReset(x.children);
      }
      x.stats.checkboxStatus = "false";
    });
  };

  const deleteItem = (item: TreeItem) => {
    const temparr = item.stats?.getParent(item.tree_id)?.children;
    const deleteTarget = movetarget?.filter((x: any) => {
      return x.tree_id === item.tree_id;
    });
    console.log(deleteTarget);
    if (deleteTarget.length > 0) {
      deleteTargetItem.push(deleteTarget[0]);
    }
    const deleteIdx: any = temparr?.findIndex((obj: any) => {
      return obj.tree_id === deleteTarget[0].tree_id;
    });
    console.log(deleteIdx);
    if (deleteIdx != -1) {
      item.stats?.getParent(item.tree_id)?.children?.splice(deleteIdx, 1);
      NotifyToParent(item, item.stats?.getParent(item.tree_id));
      checkboxReset(TreeCompTgt.value.GetDataObject());
    } else {
      // item.stats?.getParent(item.role_id)?.children?.splice(deleteIdx, 1);
      checkboxReset(TreeCompTgt.value.GetDataObject());
    }
    // NotifyToParent(item, item.stats?.getParent(item.item_key));
    // checkboxReset(TreeCompTgt.value.GetDataObject());

    // ******************** 이전코드 ***************************//

    // console.log("겟파렌트", item.stats?.getParent(item.item_key));
    // let temparr = item.stats?.getParent(item.item_key)?.children;
    // console.log("아이템 겟 파렌트의 칠드런 필터 동작 전", temparr);

    // if (temparr) {
    //   temparr = temparr?.filter((element) => {
    //     return element.item_key !== item.item_key;
    //   });
    //   // 리턴했을때
    //   console.log("아이템 겟 파렌트의 칠드런의 필터 동작 후 ", temparr);
    //   console.log(item.stats!.getParent(item.item_key));
    //   item.stats!.getParent(item.item_key)!.children = temparr;
    //   NotifyToParent(item, item.stats?.getParent(item.item_key));
    //   checkboxReset(TreeCompTgt.value.GetDataObject());
    // }
    // **********************************************
    console.log("삭제완료");
    // }
  };
  const deleteRoot = (item: TreeItem) => {
    const deleteRootTarget = TreeCompTgt.value
      .GetDataObject()
      .filter((x: any) => {
        return x.tree_id === item.tree_id;
      });
    if (deleteRootTarget.length > 0) {
      deleteTargetItem.push(deleteRootTarget[0]);
    }

    console.log(deleteRootTarget);
    if (deleteRootTarget && deleteRootTarget.length === 1) {
      const rootIdx = TreeCompTgt.value
        .GetDataObject()
        .findIndex((obj: any) => obj.tree_id == deleteRootTarget[0]?.tree_id);
      TreeCompTgt.value.GetDataObject().splice(rootIdx, 1);
      // checkboxReset(TreeCompTgt.value.GetDataObject());
      console.log("루트 삭제 완료");
    }
    // }
  };
  items.forEach((element) => {
    if (element.stats?.getParent(element.tree_id) == undefined) {
      deleteRoot(element);
    } else {
      deleteItem(element);
    }
  });

  const rtnVal = deleteTargetItem.filter((item: any, i: any) => {
    return (
      deleteTargetItem.findIndex((item2: any, j: any) => {
        return item?.tree_id === item2?.tree_id;
      }) === i
    );
  });

  return rtnVal;
};
