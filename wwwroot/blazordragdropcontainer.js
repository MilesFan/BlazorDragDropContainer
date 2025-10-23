// This is a JavaScript module that is loaded on demand. It can export any number of
// functions, and may import other JavaScript modules if required.
function parentUntil(element, parentClass) {
    // Traverse up the DOM tree
    while (element && element !== document.documentElement) {
        // Check if the current element has the specified class
        if (element.classList && element.classList.contains(parentClass)) {
            return element;  // Return the ancestor with the specified class
        }
        element = element.parentElement;  // Move to the parent node
    }

    return null;  // Return null if no matching ancestor is found
}

var isDragging = false;
function listenToDragStart(event) {
    if (!event.target) return;
    if (event.target.classList && event.target.classList.contains('drag_handle')) {
        isDragging = true;
        let draggClass = event.target.dataset.draggingclass;
        if (draggClass) event.target.classList.add(draggClass);
        let container = parentUntil(event.target, "dragdropcontainer");
        event.target.classList.remove('dragover');
        let itemid = event.target.dataset.itemid;
        container.querySelectorAll(".drag_handle_hide_when_dragging")
            .forEach(item => {
                setTimeout(() => item.style.setProperty("display", "none", "important"), 100);
            });
        container.querySelectorAll(".drop_zone")
            .forEach(item => {
                setTimeout(() => item.style.removeProperty('display'), 100);
            });
        //container.querySelectorAll(".drag_handle")
        //    .forEach(item => {
        //        if (itemid != item.dataset.itemid)
        //            setTimeout(() => item.style.setProperty("display", "none", "important"), 100);
        //    });
        //container.querySelectorAll(".drop_zone")
        //    .forEach(item => {
        //        if (itemid != item.dataset.dropzoneid)
        //            setTimeout(() => item.style.display = '', 100);
        //    });
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", itemid);
    }
}
function listenToDropZoneDragOver(event) {
    if (!event.target) return;
    if (isDragging && event.target.classList && event.target.classList.contains('drop_zone')) {
        event.preventDefault();
    }
}
function listenToDropZoneDragEnter(event) {
    if (!event.target) return;
    if (event.target.classList && event.target.classList.contains('drop_zone')) {
        if (isDragging) {
            event.target.classList.add('dragover');
        }
    }
}
function listenToDropZoneDragLeave(event) {
    if (!event.target) return;
    if (isDragging && event.target.classList && event.target.classList.contains('drop_zone')) {
        event.target.classList.remove('dragover');
    }
}
async function listenToDropZoneDrop(event) {
    if (!event.target) return;
    if (isDragging && event.target.classList && event.target.classList.contains('drop_zone')) {

        let container = parentUntil(event.target, "dragdropcontainer");

        event.target.classList.remove('dragover');
        let id = event.dataTransfer.getData("text/plain");
        let element = document.querySelector('[data-itemid="' + id + '"');
        if (!element) return;
        let app_ref = container.app_ref;

        let itemid = element.dataset.itemid;
        let dropzoneid = event.target.dataset.dropzoneid;
        let extradata = event.target.dataset.extradata;
        try {
            await app_ref.invokeMethodAsync("JsOnDrop", itemid, dropzoneid, extradata);
        }
        catch (e) {
            console.log(e);
        }
    }
}
async function listenToDragEnd(event) {

    let draggClass = event.target.dataset.draggingclass;
    if (draggClass) event.target.classList.remove(draggClass);

    let container = parentUntil(event.target, "dragdropcontainer");
    container.querySelectorAll(".drag_handle").forEach(task => task.style.removeProperty('display'));
    container.querySelectorAll(".drop_zone").forEach(task => task.style.setProperty("display", "none", "important"));

    isDragging = false;
}
export function init(app_ref, container_id) {
    let container = document.getElementById(container_id);
    container.app_ref = app_ref;
    container.addEventListener("dragstart", listenToDragStart);
    container.addEventListener("dragenter", listenToDropZoneDragEnter);
    container.addEventListener("dragleave", listenToDropZoneDragLeave);
    container.addEventListener("dragover", listenToDropZoneDragOver);
    container.addEventListener("dragend", listenToDragEnd);
    container.addEventListener("drop", listenToDropZoneDrop);
}
export function uninit(container_id) {
    let container = document.getElementById(container_id);
    container.removeEventListener("dragstart", listenToDragStart);
    container.removeEventListener("dragenter", listenToDropZoneDragEnter);
    container.removeEventListener("dragleave", listenToDropZoneDragLeave);
    container.removeEventListener("dragover", listenToDropZoneDragOver);
    container.removeEventListener("dragend", listenToDragEnd);
    container.removeEventListener("drop", listenToDropZoneDrop);
}