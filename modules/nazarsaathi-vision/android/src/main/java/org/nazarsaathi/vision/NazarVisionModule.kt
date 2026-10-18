package org.nazarsaathi.vision

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import java.io.File
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.objects.ObjectDetection
import com.google.mlkit.vision.objects.defaults.ObjectDetectorOptions
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Android-first on-device inference. The camera supplies real photo file URIs.
 * Inference never sends photos to a remote service.
 *
 * ML Kit's bundled default classifier uses coarse categories, NOT YOLO/COCO classes.
 * A no-result frame is not evidence that a walking route is clear.
 */
class NazarVisionModule : Module() {
  private val main = Handler(Looper.getMainLooper())
  private val detector = ObjectDetection.getClient(
    ObjectDetectorOptions.Builder()
      .setDetectorMode(ObjectDetectorOptions.STREAM_MODE)
      .enableMultipleObjects()
      .enableClassification()
      .build()
  )
  private val textRecognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
  private var recognizer: SpeechRecognizer? = null
  private var speechActive = false

  override fun definition() = ModuleDefinition {
    Name("NazarVision")
    Events("onSpeechStart", "onSpeechEnd", "onSpeechResult", "onSpeechError")

    AsyncFunction("detect") { imageUri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) {
        promise.reject("NO_CONTEXT", "Android context unavailable", null)
      } else {
        try {
          val image = InputImage.fromFilePath(ctx, Uri.parse(imageUri))
          detector.process(image)
            .addOnSuccessListener { result ->
              val objects = result.map { obj ->
                val bbox = obj.boundingBox
                val label = obj.labels.maxByOrNull { it.confidence }
                mapOf(
                  "id" to (obj.trackingId ?: -1),
                  "label" to (label?.text ?: "Unclassified object"),
                  "confidence" to (label?.confidence ?: 0.0f),
                  "x" to bbox.left, "y" to bbox.top,
                  "width" to bbox.width(), "height" to bbox.height(),
                  "hasClass" to (label != null)
                )
              }
              promise.resolve(mapOf("width" to image.width,"height" to image.height,"objects" to objects))
            }
            .addOnFailureListener { err -> promise.reject("DETECTION_FAILED", err.message ?: "ML Kit failure", err) }
        } catch (e: Exception) {
          promise.reject("IMAGE_INVALID", e.message ?: "Invalid camera image", e)
        }
      }
    }

    AsyncFunction("recognizeText") { imageUri: String, promise: Promise ->
      val ctx = appContext.reactContext
      if (ctx == null) promise.reject("NO_CONTEXT", "Android context unavailable", null)
      else try {
        val image = InputImage.fromFilePath(ctx, Uri.parse(imageUri))
        textRecognizer.process(image)
          .addOnSuccessListener { text ->
            // Bundled ML Kit model recognizes Latin script, not Urdu Nastaliq.
            promise.resolve(mapOf("text" to text.text, "width" to image.width, "height" to image.height))
          }
          .addOnFailureListener { err -> promise.reject("OCR_FAILED", err.message ?: "Text recognition error", err) }
      } catch(e: Exception) { promise.reject("IMAGE_INVALID", e.message ?: "Invalid camera image", e) }
    }

    AsyncFunction("removeTemporaryPhoto") { imageUri: String ->
      val ctx=appContext.reactContext
      val path=Uri.parse(imageUri).path
      val cache=ctx?.cacheDir?.canonicalPath
      if(path!=null&&cache!=null){
        val file=File(path)
        val real=file.canonicalPath
        if(real.startsWith(cache+File.separator))file.delete()
      }
    }

    Function("speechAvailable") {
      val ctx = appContext.reactContext
      ctx != null && SpeechRecognizer.isRecognitionAvailable(ctx)
    }

    Function("startListening") { locale: String ->
      val ctx = appContext.reactContext
      if (ctx != null) main.post {
        if (ctx.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
          sendEvent("onSpeechError", mapOf("error" to "Microphone permission denied"))
          return@post
        }
        if (!SpeechRecognizer.isRecognitionAvailable(ctx)) {
          sendEvent("onSpeechError", mapOf("error" to "Android speech recognition service unavailable"))
          return@post
        }
        recognizer?.cancel()
        recognizer?.destroy()
        recognizer = SpeechRecognizer.createSpeechRecognizer(ctx).also { sr ->
          sr.setRecognitionListener(object: RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) { speechActive = true; sendEvent("onSpeechStart", emptyMap<String, Any>()) }
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(rmsdB: Float) {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onError(error: Int) {
              speechActive = false
              sendEvent("onSpeechError", mapOf("error" to "Android speech error code $error"))
              sendEvent("onSpeechEnd", emptyMap<String, Any>())
            }
            override fun onResults(results: Bundle?) {
              val phrase = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
              if (!phrase.isNullOrBlank()) sendEvent("onSpeechResult", mapOf("text" to phrase))
              speechActive = false
              sendEvent("onSpeechEnd", emptyMap<String, Any>())
            }
            override fun onPartialResults(partial: Bundle?) {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
          })
          val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, locale)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, locale)
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false)
          }
          sr.startListening(intent)
        }
      }
    }

    Function("stopListening") {
      main.post {
        recognizer?.stopListening()
        speechActive = false
        sendEvent("onSpeechEnd", emptyMap<String, Any>())
      }
    }

    Function("abortListening") {
      main.post {
        recognizer?.cancel()
        speechActive = false
      }
    }

    OnDestroy {
      main.post {
        recognizer?.cancel()
        recognizer?.destroy()
        recognizer = null
      }
      detector.close()
      textRecognizer.close()
    }
  }
}
