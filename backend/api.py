from flask import Flask, jsonify
from data_streamer import start_streaming
from model_train import train_model

app = Flask(__name__)

@app.route('/train_model', methods=['POST'])
def train():
    result = train_model()  # Call the function to train the model
    return jsonify(result)

@app.route('/start_streaming', methods=['GET'])
def stream():
    result = start_streaming()  # Call the function to start streaming
    return jsonify(result)

if __name__ == '__main__':
    print("Starting the Flask app...")  # Debugging line
    app.run(debug=True, port=5000)
