using UnityEngine;
using UnityEngine.AI;
using Photon.Pun;

public class EntityAI : MonoBehaviourPunCallbacks, IPunObservable
{
    public enum EntityState { Idle, Wandering, Hearing, Chasing, Attacking }

    [Header("State Settings")]
    public EntityState currentState = EntityState.Idle;
    public GameObject beautifulModel;
    public GameObject terrifyingModel;

    [Header("Movement")]
    public NavMeshAgent agent;
    public Transform[] waypoints;
    public float wanderSpeed = 2f;
    public float chaseSpeed = 5f;

    [Header("Detection")]
    public float detectionRadius = 15f;
    public Transform currentTarget;

    private float idleTimer;
    private bool isAggressive = false;

    void Start()
    {
        agent = GetComponent<NavMeshAgent>();
        SetVisualState(false);
    }

    void Update()
    {
        // Only the Master Client calculates AI logic to prevent desync
        if (PhotonNetwork.IsConnected && !PhotonNetwork.IsMasterClient) return;

        FSM();
    }

    void FSM()
    {
        switch (currentState)
        {
            case EntityState.Idle:
                HandleIdle();
                break;
            case EntityState.Wandering:
                HandleWandering();
                break;
            case EntityState.Hearing:
                HandleHearing();
                break;
            case EntityState.Chasing:
                HandleChasing();
                break;
            case EntityState.Attacking:
                HandleAttacking();
                break;
        }
    }

    void HandleIdle()
    {
        agent.isStopped = true;
        idleTimer += Time.deltaTime;
        if (idleTimer > 3f)
        {
            idleTimer = 0;
            currentState = EntityState.Wandering;
            agent.isStopped = false;
            agent.speed = wanderSpeed;
            SetNextWanderDestination();
        }
    }

    void HandleWandering()
    {
        if (!agent.pathPending && agent.remainingDistance < 0.5f)
        {
            currentState = EntityState.Idle;
        }
    }

    void HandleHearing()
    {
        if (!agent.pathPending && agent.remainingDistance < 1f)
        {
            currentState = EntityState.Idle;
            SetVisualState(false);
        }
    }

    void HandleChasing()
    {
        if (currentTarget != null)
        {
            agent.SetDestination(currentTarget.position);
            if (Vector3.Distance(transform.position, currentTarget.position) < 2f)
            {
                currentState = EntityState.Attacking;
            }
        }
        else
        {
            currentState = EntityState.Wandering;
            SetVisualState(false);
        }
    }

    void HandleAttacking()
    {
        Debug.Log("Entity is attacking " + currentTarget.name);
        currentState = EntityState.Idle;
    }

    // Call this via RPC or local trigger on Master Client
    [PunRPC]
    public void OnSoundDetected(Vector3 soundPosition)
    {
        if (currentState != EntityState.Chasing)
        {
            currentState = EntityState.Hearing;
            agent.isStopped = false;
            agent.SetDestination(soundPosition);
            SetVisualState(true);
        }
    }

    public void TriggerChase(Transform target)
    {
        currentTarget = target;
        currentState = EntityState.Chasing;
        agent.speed = chaseSpeed;
        SetVisualState(true);
    }

    void SetVisualState(bool aggressive)
    {
        isAggressive = aggressive;
        beautifulModel.SetActive(!isAggressive);
        terrifyingModel.SetActive(isAggressive);
    }

    void SetNextWanderDestination()
    {
        if (waypoints.Length > 0)
        {
            int index = Random.Range(0, waypoints.Length);
            agent.SetDestination(waypoints[index].position);
        }
    }

    // Synchronize State and Visuals for all players
    public void OnPhotonSerializeView(PhotonStream stream, PhotonMessageInfo info)
    {
        if (stream.IsWriting)
        {
            stream.SendNext((int)currentState);
            stream.SendNext(isAggressive);
        }
        else
        {
            currentState = (EntityState)stream.ReceiveNext();
            bool newAggressive = (bool)stream.ReceiveNext();
            if (newAggressive != isAggressive)
            {
                SetVisualState(newAggressive);
            }
        }
    }
}
