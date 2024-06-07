import { _decorator, Component, Label, AudioClip, find, Button, director, AudioSource, NodeEventType } from 'cc';
const { ccclass, property } = _decorator;
declare const firebase: any;

@ccclass('Init')
export default class Init extends Component {

    @property(Label)
    EmailInput: Label = null;

    @property(Label)
    PasswordInput: Label = null;

    @property(Label)
    UserInput: Label = null;

    @property(AudioClip)
    BGM: AudioClip = null;

    /* userData = null;
    userKey = null; */

    onLoad() {
        /* firebase.database().ref("currentUser").on("value", (snap) => {
            this.userData = snap.val();
        })
        firebase.database().ref("currentKey").on("value", (snap) => {
            this.userKey = snap.val();
        }) */
    }

    start() {
        if (this.BGM != null) {
            const audioSource = this.node.getComponent(AudioSource);
            if (audioSource) {
                audioSource.clip = this.BGM;
                audioSource.play();
            }
        }

        if (this.node.name == "Sign In Button") {
            this.addClickEvent("Canvas/Start Menu/Sign In Button", this.loadSignInScene);
        }
        else if (this.node.name == "Sign Up Button") {
            this.addClickEvent("Canvas/Start Menu/Sign Up Button", this.loadSignUpScene);
        }
        else if (this.node.name == "Sign In Confirm Button") {
            this.addClickEvent("Canvas/Sign In/Sign In Confirm Button", this.SignIn);
        }
        else if (this.node.name == "Sign Up Confirm Button") {
            this.addClickEvent("Canvas/Sign Up/Sign Up Confirm Button", this.SignUp);
        }
        else if (this.node.name == "Online") {
            this.addClickEvent("Canvas/Online", this.loadOnlineGame);
        }
        else if (this.node.name == "AI") {
            this.addClickEvent("Canvas/AI", this.loadAIGame);
        }
        else if (this.node.name == "Leader Board") {
            this.addClickEvent("Canvas/Leader Board", this.LeaderBoard);
        }
        else if (this.node.name == "Sign Out") {
            this.addClickEvent("Canvas/Sign Out", this.SignOut);
        }
        else if (this.node.name == "close button 1") {
            this.addClickEvent("Canvas/Board/close button 1", this.ReturnToLobby);
        }
        else if (this.node.name == "close button 2") {
            this.addClickEvent("Canvas/Sign In/close button 2", this.ReturnToMenu);
        }
        else if (this.node.name == "close button 3") {
            this.addClickEvent("Canvas/Sign Up/close button 3", this.ReturnToMenu);
        }
        else if (this.node.name == "Replay button") {
            this.addClickEvent("Canvas/Replay button", this.ReturnToLobby);
        }
        else if (this.node.name == "LoginBtn") {
            this.addClickEvent("Canvas/Menu/UIBtn/LoginBtn", this.loadSignInScene);
        }
        else if (this.node.name == "ScoreBtn") {
            this.addClickEvent("Canvas/Menu/UIBtn/ScoreBtn", this.LeaderBoard);
        }
        else if (this.node.name == "CharBtn") {
            this.addClickEvent("Canvas/Menu/UIBtn/CharBtn", this.ReturnToLobby);
        }
    }

    addClickEvent(buttonPath: string, handler: () => void) {
        const buttonNode = find(buttonPath);
        if (buttonNode) {
            const button = buttonNode.getComponent(Button);
            if (button) {
                button.node.on(NodeEventType.TOUCH_END, handler, this);
            }
        }
    }

    loadSignInScene() {
        this.stopAllAudio();
        director.loadScene("Sign In");
    }

    loadSignUpScene() {
        this.stopAllAudio();
        director.loadScene("Sign Up");
    }

    SignIn() {
        /* console.log(this.EmailInput.string, this.PasswordInput.string);
        let email = this.EmailInput.string;
        let password = this.PasswordInput.string;

        firebase.auth().signInWithEmailAndPassword(email, password).then((userCredential) => {
            var currentKey;
            var currentUserData;
            var user = userCredential.user;
            firebase.database().ref("userData").once("value", (snapshot) => {
                snapshot.forEach((snap2) => {
                    if (snap2.val().Email == user.email) {
                        currentUserData = snap2.val();
                        currentKey = snap2.key;
                    }
                });
            }).then(() => {
                firebase.database().ref().update({ currentUser: currentUserData });
                firebase.database().ref().update({ currentKey: currentKey });
                this.stopAllAudio();
                director.loadScene("Lobby");
            });
        }).catch(e => alert(e)); */
        director.loadScene("Lobby");
    }

    SignUp() {
        /* console.log(this.EmailInput.string, this.PasswordInput.string, this.UserInput.string);
        let email = this.EmailInput.string;
        let password = this.PasswordInput.string;
        let username = this.UserInput.string;

        firebase.auth().createUserWithEmailAndPassword(email, password).then((userCredential) => {
            var user = userCredential.user;
            var data = {
                Email: email,
                Username: username,
                life: 5,
                time: 300,
                scores: 0,
                clear1: 0,
                level1_score: 0,
                highest_level1_score: 0,
                level2_score: 0,
                highest_level2_score: 0,
                highestScore: 0,
                status: 0
            };

            firebase.database().ref("userData").push(data).then((cur) => {
                firebase.database().ref().update({ currentUser: data });
                firebase.database().ref().update({ currentKey: cur.key });
                this.stopAllAudio();
                director.loadScene("Level Select");
            }).catch((err) => {
                alert(err.message);
            });
        }).catch(e => alert(e.message)); */
        director.loadScene("Lobby");
    }

    loadOnlineGame() {
        this.stopAllAudio();
       /*  firebase.database().ref("userData/" + this.userKey).update({ status: 1 });
        firebase.database().ref("currentUser").update({ status: 1 }); */
        director.loadScene("Start");
    } 

    loadAIGame() {
        /* if (this.userData.clear1 == 1) {
            this.stopAllAudio();
            firebase.database().ref("userData/" + this.userKey).update({ status: 2 });
            firebase.database().ref("currentUser").update({ status: 2 });
            director.loadScene("Start 2");
        } else {
            alert("Please first clear level 1");
        } */
        this.stopAllAudio();
        director.loadScene("online-test");
    } 

    LeaderBoard() {
        this.stopAllAudio();
        director.loadScene("Leader board");
    }

    SignOut() {
        /* firebase.auth().signOut().then(() => {
            this.stopAllAudio();
            director.loadScene("Menu");
        }).catch((e) => { alert("error on signout") }); */
        this.stopAllAudio();
        director.loadScene("Menu");
    }

    ReturnToLobby() {
        this.stopAllAudio();
        director.loadScene("mainMenu");
    }

    ReturnToMenu() {
        this.stopAllAudio();
        director.loadScene("Menu");
    }

    stopAllAudio() {
        const audioSource = this.node.getComponent(AudioSource);
        if (audioSource) {
            audioSource.stop();
        }
    }
}
