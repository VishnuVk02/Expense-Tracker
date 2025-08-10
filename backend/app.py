from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import matplotlib.pyplot as plt
import matplotlib
import plotly.graph_objects as go
import plotly.express as px
import plotly.utils
import json
import io
import base64
from datetime import datetime
import pandas as pd

# Set matplotlib to use non-interactive backend
matplotlib.use('Agg')

app = Flask(__name__)
CORS(app)

# Configure matplotlib for better styling
plt.style.use('seaborn-v0_8')
matplotlib.rcParams['font.family'] = 'DejaVu Sans'
matplotlib.rcParams['font.size'] = 10

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "Analytics API is running"})

@app.route('/api/charts/pie', methods=['POST'])
def generate_pie_chart():
    try:
        data = request.json
        expenses = data.get('expenses', [])
        
        if not expenses:
            return jsonify({"error": "No expense data provided"}), 400
        
        # Process expense data
        category_totals = {}
        for expense in expenses:
            category = expense.get('category', 'other')
            amount = float(expense.get('amount', 0))
            category_totals[category] = category_totals.get(category, 0) + amount
        
        if not category_totals:
            return jsonify({"error": "No valid expense data found"}), 400
        
        # Create pie chart using matplotlib
        fig, ax = plt.subplots(figsize=(10, 8))
        
        # Define colors for categories
        colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#F8BBD9']
        
        # Prepare data for plotting
        categories = list(category_totals.keys())
        amounts = list(category_totals.values())
        
        # Create pie chart
        wedges, texts, autotexts = ax.pie(
            amounts, 
            labels=categories, 
            autopct='%1.1f%%',
            startangle=90,
            colors=colors[:len(categories)],
            shadow=True,
            explode=[0.05] * len(categories)
        )
        
        # Customize text properties
        for autotext in autotexts:
            autotext.set_color('white')
            autotext.set_fontweight('bold')
            autotext.set_fontsize(12)
        
        for text in texts:
            text.set_fontsize(12)
            text.set_fontweight('bold')
        
        ax.set_title('Expense Distribution by Category', fontsize=16, fontweight='bold', pad=20)
        
        # Save chart to bytes
        img_buffer = io.BytesIO()
        plt.savefig(img_buffer, format='png', dpi=300, bbox_inches='tight', 
                   facecolor='white', edgecolor='none')
        img_buffer.seek(0)
        
        # Convert to base64
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        
        plt.close()
        
        return jsonify({
            "success": True,
            "chart": f"data:image/png;base64,{img_base64}",
            "data": {
                "categories": categories,
                "amounts": amounts,
                "total": sum(amounts)
            }
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/charts/bar', methods=['POST'])
def generate_bar_chart():
    try:
        data = request.json
        expenses = data.get('expenses', [])
        
        if not expenses:
            return jsonify({"error": "No expense data provided"}), 400
        
        # Process expense data by month
        monthly_totals = {}
        for expense in expenses:
            try:
                date = datetime.strptime(expense.get('date', ''), '%Y-%m-%d')
                month_key = date.strftime('%Y-%m')
                amount = float(expense.get('amount', 0))
                monthly_totals[month_key] = monthly_totals.get(month_key, 0) + amount
            except (ValueError, TypeError):
                continue
        
        if not monthly_totals:
            return jsonify({"error": "No valid expense data found"}), 400
        
        # Sort by month
        sorted_months = sorted(monthly_totals.keys())
        months = [datetime.strptime(m, '%Y-%m').strftime('%b %Y') for m in sorted_months]
        amounts = [monthly_totals[m] for m in sorted_months]
        
        # Create bar chart using matplotlib
        fig, ax = plt.subplots(figsize=(12, 8))
        
        bars = ax.bar(months, amounts, 
                     color='linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                     alpha=0.8,
                     edgecolor='white',
                     linewidth=2)
        
        # Customize chart
        ax.set_title('Monthly Expense Trends', fontsize=16, fontweight='bold', pad=20)
        ax.set_xlabel('Month', fontsize=12, fontweight='bold')
        ax.set_ylabel('Total Amount (₹)', fontsize=12, fontweight='bold')
        
        # Rotate x-axis labels for better readability
        plt.xticks(rotation=45, ha='right')
        
        # Add value labels on bars
        for bar, amount in zip(bars, amounts):
            height = bar.get_height()
            ax.text(bar.get_x() + bar.get_width()/2., height + max(amounts)*0.01,
                   f'₹{amount:.0f}', ha='center', va='bottom', fontweight='bold')
        
        # Add grid
        ax.grid(True, alpha=0.3, axis='y')
        
        # Save chart to bytes
        img_buffer = io.BytesIO()
        plt.savefig(img_buffer, format='png', dpi=300, bbox_inches='tight', 
                   facecolor='white', edgecolor='none')
        img_buffer.seek(0)
        
        # Convert to base64
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        
        plt.close()
        
        return jsonify({
            "success": True,
            "chart": f"data:image/png;base64,{img_base64}",
            "data": {
                "months": months,
                "amounts": amounts,
                "total": sum(amounts)
            }
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/charts/interactive', methods=['POST'])
def generate_interactive_charts():
    try:
        data = request.json
        expenses = data.get('expenses', [])
        chart_type = data.get('type', 'pie')
        
        if not expenses:
            return jsonify({"error": "No expense data provided"}), 400
        
        if chart_type == 'pie':
            # Create interactive pie chart using plotly
            category_totals = {}
            for expense in expenses:
                category = expense.get('category', 'other')
                amount = float(expense.get('amount', 0))
                category_totals[category] = category_totals.get(category, 0) + amount
            
            fig = go.Figure(data=[go.Pie(
                labels=list(category_totals.keys()),
                values=list(category_totals.values()),
                hole=0.4,
                marker_colors=['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#F8BBD9']
            )])
            
            fig.update_layout(
                title="Expense Distribution by Category",
                title_x=0.5,
                font=dict(size=14),
                showlegend=True,
                height=600
            )
            
        elif chart_type == 'bar':
            # Create interactive bar chart using plotly
            monthly_totals = {}
            for expense in expenses:
                try:
                    date = datetime.strptime(expense.get('date', ''), '%Y-%m-%d')
                    month_key = date.strftime('%Y-%m')
                    amount = float(expense.get('amount', 0))
                    monthly_totals[month_key] = monthly_totals.get(month_key, 0) + amount
                except (ValueError, TypeError):
                    continue
            
            sorted_months = sorted(monthly_totals.keys())
            months = [datetime.strptime(m, '%Y-%m').strftime('%b %Y') for m in sorted_months]
            amounts = [monthly_totals[m] for m in sorted_months]
            
            fig = go.Figure(data=[go.Bar(
                x=months,
                y=amounts,
                marker_color='linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                text=[f'₹{amount:.0f}' for amount in amounts],
                textposition='auto'
            )])
            
            fig.update_layout(
                title="Monthly Expense Trends",
                title_x=0.5,
                xaxis_title="Month",
                yaxis_title="Total Amount (₹)",
                font=dict(size=14),
                height=600
            )
        
        # Convert to JSON
        chart_json = json.dumps(fig, cls=plotly.utils.PlotlyJSONEncoder)
        
        return jsonify({
            "success": True,
            "chart": chart_json,
            "type": chart_type
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/analytics/summary', methods=['POST'])
def get_analytics_summary():
    try:
        data = request.json
        expenses = data.get('expenses', [])
        budget = data.get('budget', 0)
        
        if not expenses:
            return jsonify({"error": "No expense data provided"}), 400
        
        # Calculate summary statistics
        total_amount = sum(float(expense.get('amount', 0)) for expense in expenses)
        total_transactions = len(expenses)
        
        # Category breakdown
        category_totals = {}
        for expense in expenses:
            category = expense.get('category', 'other')
            amount = float(expense.get('amount', 0))
            category_totals[category] = category_totals.get(category, 0) + amount
        
        categories_used = len(category_totals)
        
        # Monthly breakdown
        monthly_totals = {}
        for expense in expenses:
            try:
                date = datetime.strptime(expense.get('date', ''), '%Y-%m-%d')
                month_key = date.strftime('%Y-%m')
                amount = float(expense.get('amount', 0))
                monthly_totals[month_key] = monthly_totals.get(month_key, 0) + amount
            except (ValueError, TypeError):
                continue
        
        # Top spending categories
        top_categories = sorted(category_totals.items(), key=lambda x: x[1], reverse=True)[:3]
        
        # Budget analysis
        budget_analysis = {}
        if budget > 0:
            remaining_budget = budget - total_amount
            budget_usage_percentage = (total_amount / budget) * 100
            is_over_budget = remaining_budget < 0
            
            budget_analysis = {
                "budget": budget,
                "remaining_budget": remaining_budget,
                "budget_usage_percentage": budget_usage_percentage,
                "is_over_budget": is_over_budget,
                "budget_status": "over_budget" if is_over_budget else "within_budget"
            }
        
        return jsonify({
            "success": True,
            "summary": {
                "total_amount": total_amount,
                "total_transactions": total_transactions,
                "categories_used": categories_used,
                "months_covered": len(monthly_totals),
                "budget_analysis": budget_analysis,
                "top_categories": [
                    {
                        "category": cat,
                        "amount": amount,
                        "percentage": (amount / total_amount * 100) if total_amount > 0 else 0,
                        "budget_percentage": (amount / budget * 100) if budget > 0 else 0
                    }
                    for cat, amount in top_categories
                ]
            }
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
