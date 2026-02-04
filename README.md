# 💰 Expense Split

Teile Ausgaben fair mit deiner Gruppe. Perfekt für Urlaube, WG-Leben oder Events.

## ✨ Features

- **👥 Gruppen erstellen** - Beliebig viele Teilnehmer
- **💰 Ausgaben erfassen** - Wer hat was bezahlt?
- **⚖️ Automatische Berechnung** - Wer schuldet wem wie viel?
- **💸 Abrechnungsvorschläge** - Minimale Transaktionen
- **📊 Live-Statistiken** - Gesamtausgaben und Durchschnitt
- **🏷️ Flexible Aufteilung** - Ausgaben auf beliebige Personen verteilen
- **📤 JSON Export** - Daten exportieren und sichern
- **💾 LocalStorage** - Daten bleiben lokal gespeichert
- **🌙 Dark Mode** - Modernes, augenfreundliches Design

## 🚀 Verwendung

1. Öffne `index.html` im Browser
2. Gib die Namen der Teilnehmer ein
3. Wähle eine Währung
4. Füge Ausgaben hinzu
5. Sieh dir die automatische Abrechnung an

## 📁 Struktur

```
08-expense-split/
├── index.html      # Hauptseite
├── styles.css      # Dark Mode Styling
├── app.js          # App-Logik
└── README.md       # Dokumentation
```

## 💡 Beispiel

### Die Situation
- Anna, Ben und Clara gehen essen
- Anna zahlt 90€ für alle drei

### Die Berechnung
- Jeder schuldet 30€
- Ben und Clara schulden Anna jeweils 30€

### Das Ergebnis
Expense Split zeigt genau, wer wem wie viel überweisen muss.

## 📊 Funktionen

### Ausgaben erfassen
- Beschreibung
- Betrag
- Bezahlt von wem
- Geteilt zwischen wem

### Bilanz
- Wer hat zu viel bezahlt?
- Wer schuldet noch?
- Ausgeglichene Übersicht

### Abrechnung
- Minimale Anzahl an Transaktionen
- Klare Überweisungsanweisungen

## 💱 Währungen

- € Euro
- $ Dollar
- £ Pfund
- CHF Schweizer Franken

## 💾 Datenpersistenz

Alle Daten werden im Browser-LocalStorage gespeichert:
- Gruppeninformationen
- Teilnehmer
- Ausgaben

## 📤 Export

Exportiere alle Daten als JSON für Backup oder Weiterverarbeitung.

## 📱 Responsive

Funktioniert auf Desktop und Mobile.

---

**Made with 💰 by ognoassistent**
