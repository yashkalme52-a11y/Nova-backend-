using UnityEngine;
using Photon.Pun;

public class InteractableObject : MonoBehaviourPun
{
    public enum InteractionType { Item, Door, Exit }
    public InteractionType type;

    public string itemName;
    public bool isLocked = false;
    public string requiredItem;

    private bool _isOpened = false;

    public void Interact()
    {
        // Only the player who interacts sends the RPC
        photonView.RPC("RPC_Interact", RpcTarget.AllBuffered);
    }

    [PunRPC]
    void RPC_Interact()
    {
        switch (type)
        {
            case InteractionType.Item:
                HandlePickup();
                break;
            case InteractionType.Door:
                HandleDoor();
                break;
            case InteractionType.Exit:
                HandleExit();
                break;
        }
    }

    void HandlePickup()
    {
        Debug.Log("Picked up: " + itemName);
        // OnPickup event could be added here
        if (PhotonNetwork.IsMasterClient)
        {
            // Usually we destroy or deactivate networked items on master
            PhotonNetwork.Destroy(gameObject);
        }
        else
        {
            gameObject.SetActive(false);
        }
    }

    void HandleDoor()
    {
        if (isLocked)
        {
            Debug.Log("Door is locked.");
            return;
        }

        _isOpened = !_isOpened;
        // Simple rotation or animation for door
        // In a real project, use Animator.SetBool("isOpen", _isOpened);
        transform.Rotate(0, _isOpened ? 90 : -90, 0);
    }

    void HandleExit()
    {
        Debug.Log("Escaped!");
        if (PhotonNetwork.IsMasterClient)
        {
            // Load victory screen for everyone
            // PhotonNetwork.LoadLevel("VictoryScene");
        }
    }
}
