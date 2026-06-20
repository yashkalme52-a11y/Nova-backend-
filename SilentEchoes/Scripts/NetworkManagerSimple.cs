using UnityEngine;
using Photon.Pun;
using Photon.Realtime;

public class NetworkManagerSimple : MonoBehaviourPunCallbacks
{
    public string gameVersion = "1";
    public string roomName = "HorrorRoom";

    void Start()
    {
        Debug.Log("Connecting to Photon...");
        PhotonNetwork.ConnectUsingSettings();
        PhotonNetwork.GameVersion = gameVersion;
    }

    public override void OnConnectedToMaster()
    {
        Debug.Log("Connected to Master Server.");
        JoinRoom();
    }

    public void JoinRoom()
    {
        RoomOptions roomOptions = new RoomOptions();
        roomOptions.MaxPlayers = 2;
        PhotonNetwork.JoinOrCreateRoom(roomName, roomOptions, TypedLobby.Default);
    }

    public override void OnJoinedRoom()
    {
        Debug.Log("Joined Room: " + PhotonNetwork.CurrentRoom.Name);
        SpawnPlayer();
    }

    void SpawnPlayer()
    {
        // Spawns the player across the network
        // Note: 'PlayerPrefab' must be in a 'Resources' folder
        Vector3 randomPos = new Vector3(Random.Range(-2, 2), 0, Random.Range(-2, 2));
        PhotonNetwork.Instantiate("PlayerPrefab", randomPos, Quaternion.identity);
    }

    public override void OnPlayerEnteredRoom(Player newPlayer)
    {
        Debug.Log(newPlayer.NickName + " joined the hunt.");
    }
}
