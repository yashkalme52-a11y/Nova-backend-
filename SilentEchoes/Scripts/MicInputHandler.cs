using UnityEngine;
using UnityEngine.Events;

public class MicInputHandler : MonoBehaviour
{
    [Header("Settings")]
    public float sensitivity = 100f;
    public float threshold = 0.5f;
    public bool isDetectionEnabled = true;

    [Header("Debug")]
    public float currentLoudness = 0;

    // Passing the position of the sound to the AI
    public UnityEvent<Vector3> OnThresholdExceeded;

    private string _device;
    private AudioClip _clipRecord;
    private int _sampleWindow = 128;

    void Start()
    {
        if (Microphone.devices.Length > 0)
        {
            _device = Microphone.devices[0];
            // 1 second looping buffer is standard for real-time analysis
            _clipRecord = Microphone.Start(_device, true, 1, 44100);
        }
        else
        {
            Debug.LogError("No microphone detected!");
            isDetectionEnabled = false;
        }
    }

    void Update()
    {
        if (!isDetectionEnabled || _clipRecord == null) return;

        currentLoudness = GetLevelMax() * sensitivity;

        if (currentLoudness > threshold)
        {
            OnThresholdExceeded?.Invoke(transform.position);
            Debug.Log("Loud noise detected! Decibels: " + currentLoudness);
        }
    }

    float GetLevelMax()
    {
        float levelMax = 0;
        float[] waveData = new float[_sampleWindow];
        int micPosition = Microphone.GetPosition(_device) - (_sampleWindow + 1);

        if (micPosition < 0) return 0;

        _clipRecord.GetData(waveData, micPosition);

        for (int i = 0; i < _sampleWindow; i++)
        {
            float wavePeak = waveData[i] * waveData[i];
            if (levelMax < wavePeak)
            {
                levelMax = wavePeak;
            }
        }
        return Mathf.Sqrt(levelMax);
    }

    private void OnDisable()
    {
        if (_device != null) Microphone.End(_device);
    }
}
