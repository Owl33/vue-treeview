// import { TreeItem } from "../types";

// export function mouseHandler() {
//     const addHoverClass = (event: DragEvent): void => {
//         const target = event.currentTarget as HTMLElement;

//         if (target) {
//             target.classList.add('drag-over')
//         }
//     }

//     const removeHoverClass =(event: DragEvent): void => {
//         const target = event.currentTarget as HTMLElement;

//         if (target) {
//             target.classList.remove('drag-over');
//         }
//     }

//     const onDragNode = (item: TreeItem, event: DragEvent): void => {
//         if (event.dataTransfer) {
//             event.dataTransfer.setData('text/plain', JSON.stringify(item));
//         }
//     }

//     const onDropNode = (dropHost: TreeItem, event: DragEvent, isDropValid: (item1: TreeItem, item2: TreeItem) => boolean): void => {
//         console.log('드랍소스:', JSON.parse(event.dataTransfer!.getData('text/plain')))
//         console.log('드랍타겟:', dropHost)

//         if (event.dataTransfer) {
//             const droppedNode = JSON.parse(event.dataTransfer.getData('text/plain')) as TreeItem;

//             removeHoverClass(event)

//             if (droppedNode.id === dropHost.id) {
//                 return
//             }
            

// console.log(isDropValid)

//             if (!isDropValid(droppedNode, dropHost)) console.log('invalid');
//             dropHost.children?.push(droppedNode);
//             console.log('after:', dropHost)
//         }
//     }

//     return {
//         addHoverClass,
//         removeHoverClass,
//         onDragNode,
//         onDropNode
//     }
// }