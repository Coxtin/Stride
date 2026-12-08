let timerNotification = null;

export async function showNotification (taskName) {
    if (!("Notification" in window) || Notification.permission !== "granted")
        return;

    const title = "Time's Up!";
    const options = {
        body: `Have you finished ${taskName}`,
        icon: "./icons/favicon-32x32.png"
    }
    timerNotification = new Notification(title, options);
    setTimeout(() => {
        timerNotification.close();
    }, 5000)
};

export function closeNotification(){

    if (timerNotification){
        timerNotification.close();
        timerNotification = null;
    }

}

export function showError(){
    const notificationError = document.getElementById("notification-error");
    if (notificationError){
        notificationError.style.display = "block";
        notificationError.textContent = "Notifications blocked";
    }
}

export async function grandOrRevokeNotifications(){
    
    if (!("Notification" in window)) {
        console.log("Browser ul nu suporta notificari de sistem");
        return false;
    }

    if (Notification.permission === "granted")
        return true;
    else if (Notification.permission === "default"){
        const permission = await Notification.requestPermission();
        return permission === "granted";
    }

    showError();
    return false;
}