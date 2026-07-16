---
title: "Proje: Fine-tune Et ve Servis Et"
checklist:
  - id: baseline
    text: "Görev seçildi, base modelin eval skoru ölçüldü (baseline)"
  - id: dataset
    text: "En az 200 örneklik temiz eğitim seti hazırlandı (format dokümante)"
  - id: train
    text: "LoRA/QLoRA ile fine-tuning tamamlandı (lokal GPU veya kiralık: Colab/RunPod)"
  - id: eval
    text: "Fine-tuned model, base model ve prompted büyük model aynı eval'de karşılaştırıldı"
  - id: serve
    text: "Model vLLM (veya Ollama) ile OpenAI-uyumlu endpoint olarak servis ediliyor"
  - id: writeup
    text: "README: veri hazırlığı, eğitim ayarları, karşılaştırma tablosu, maliyet analizi"
---

# Proje: Fine-tune Et ve Servis Et

Dar bir görev seç (örn. Türkçe destek taleplerini kategorilere ayırma, senin task formatında çıktı üretme) ve küçük bir open-weight modeli o göreve fine-tune et.

Bilimsel yaklaş: önce baseline ölç, sonra eğit, sonra AYNI eval ile karşılaştır. 'Fine-tuned küçük model, prompted büyük modelden ucuz ve yeterince iyi mi?' sorusuna veriyle cevap ver — gerçek şirket kararı tam olarak budur.
