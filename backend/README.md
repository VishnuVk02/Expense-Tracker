# Python Chart Generation Backend

This Python Flask backend generates beautiful charts for the Kanakku expense tracker using matplotlib and plotly.

## 🚀 Features

- **📊 Pie Charts**: Category-wise expense distribution
- **📈 Bar Charts**: Monthly expense trends
- **🎨 High-Quality Output**: 300 DPI PNG images
- **🔧 RESTful API**: Easy integration with React frontend
- **📊 Interactive Charts**: Plotly support for interactive visualizations
- **📈 Data Analytics**: Summary statistics and insights

## 🛠️ Setup Instructions

### Prerequisites

- Python 3.8 or higher
- pip (Python package installer)

### Installation

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the Flask server:**
   ```bash
   python app.py
   ```

4. **Server will start on:** `http://localhost:5000`

## 📡 API Endpoints

### Health Check
- **GET** `/api/health`
- Returns server status

### Chart Generation
- **POST** `/api/charts/pie`
- **POST** `/api/charts/bar`
- **Body:** `{ "expenses": [...] }`
- Returns base64 encoded PNG image

### Interactive Charts
- **POST** `/api/charts/interactive`
- **Body:** `{ "expenses": [...], "type": "pie|bar" }`
- Returns Plotly JSON for interactive charts

### Analytics Summary
- **POST** `/api/analytics/summary`
- **Body:** `{ "expenses": [...] }`
- Returns summary statistics

## 🎨 Chart Features

### Pie Charts
- Category-wise expense breakdown
- Percentage labels
- Custom color scheme
- Exploded segments for emphasis
- High-resolution output

### Bar Charts
- Monthly expense trends
- Value labels on bars
- Grid lines for readability
- Rotated labels for better fit
- Gradient color scheme

## 🔧 Configuration

### Matplotlib Settings
- **Backend**: Agg (non-interactive)
- **Style**: Seaborn for modern look
- **DPI**: 300 for high quality
- **Font**: DejaVu Sans

### Color Scheme
- Food: #FF6B6B (Red)
- Grocery: #4ECDC4 (Teal)
- Vehicle: #45B7D1 (Blue)
- Medical: #96CEB4 (Green)
- Shopping: #FFEAA7 (Yellow)
- Bills: #DDA0DD (Purple)
- Other: #F8BBD9 (Pink)

## 📦 Dependencies

- **Flask**: Web framework
- **Flask-CORS**: Cross-origin resource sharing
- **matplotlib**: Chart generation
- **plotly**: Interactive charts
- **pandas**: Data processing
- **numpy**: Numerical operations
- **seaborn**: Statistical visualization
- **Pillow**: Image processing

## 🚀 Usage Example

```python
import requests

# Generate pie chart
response = requests.post('http://localhost:5000/api/charts/pie', 
                        json={'expenses': expense_data})
chart_data = response.json()

# Display chart
if chart_data['success']:
    chart_image = chart_data['chart']  # Base64 encoded PNG
    # Use in your frontend
```

## 🔍 Troubleshooting

### Common Issues

1. **Port 5000 already in use:**
   ```bash
   # Change port in app.py
   app.run(debug=True, host='0.0.0.0', port=5001)
   ```

2. **Matplotlib backend issues:**
   ```python
   # Ensure Agg backend is set
   matplotlib.use('Agg')
   ```

3. **CORS errors:**
   - Ensure Flask-CORS is properly configured
   - Check frontend URL in CORS settings

### Debug Mode
- Set `debug=True` in `app.run()` for detailed error messages
- Check console output for Python errors

## 📊 Performance

- **Chart Generation**: ~100-500ms per chart
- **Image Size**: ~50-200KB per chart
- **Memory Usage**: ~50-100MB for typical usage
- **Concurrent Requests**: Supports multiple simultaneous requests

## 🔒 Security Notes

- CORS is enabled for development
- Input validation on expense data
- Error handling for malformed requests
- No persistent data storage (stateless)

## 🎯 Integration with React

The React frontend automatically:
- Sends expense data to the backend
- Displays generated charts as images
- Handles loading and error states
- Provides retry functionality

## 📈 Future Enhancements

- [ ] Line charts for trend analysis
- [ ] Heatmaps for spending patterns
- [ ] Export charts as PDF
- [ ] Custom chart themes
- [ ] Real-time chart updates
- [ ] Chart caching for performance
