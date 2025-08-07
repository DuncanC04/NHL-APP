import pandas as pd
import numpy as np
import plotly.graph_objects as go
import plotly.express as px
from plotly.subplots import make_subplots
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict, Any, List
import json

class GraphGenerator:
    def __init__(self):
        self.graph_types = [
            'bar',
            'line',
            'scatter',
            'pie',
            'heatmap',
            'box',
            'histogram',
            'area',
            'radar',
            'bubble'
        ]
    
    def list_graph_types(self) -> List[str]:
        """List available graph types"""
        return self.graph_types
    
    def generate_graph(self, graph_type: str, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a graph based on the specified type and data configuration"""
        if graph_type not in self.graph_types:
            raise ValueError(f"Graph type {graph_type} not available")
        
        if graph_type == 'bar':
            return self._generate_bar_chart(data_config)
        elif graph_type == 'line':
            return self._generate_line_chart(data_config)
        elif graph_type == 'scatter':
            return self._generate_scatter_plot(data_config)
        elif graph_type == 'pie':
            return self._generate_pie_chart(data_config)
        elif graph_type == 'heatmap':
            return self._generate_heatmap(data_config)
        elif graph_type == 'box':
            return self._generate_box_plot(data_config)
        elif graph_type == 'histogram':
            return self._generate_histogram(data_config)
        elif graph_type == 'area':
            return self._generate_area_chart(data_config)
        elif graph_type == 'radar':
            return self._generate_radar_chart(data_config)
        elif graph_type == 'bubble':
            return self._generate_bubble_chart(data_config)
        else:
            raise ValueError(f"Graph type {graph_type} not implemented")
    
    def _generate_bar_chart(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a bar chart"""
        try:
            data = data_config.get('data', [])
            x_values = data_config.get('x_values', [])
            y_values = data_config.get('y_values', [])
            title = data_config.get('title', 'Bar Chart')
            x_label = data_config.get('x_label', 'X Axis')
            y_label = data_config.get('y_label', 'Y Axis')
            
            if not data and (not x_values or not y_values):
                # Generate sample data if none provided
                x_values = ['Team A', 'Team B', 'Team C', 'Team D', 'Team E']
                y_values = [25, 30, 15, 40, 35]
            
            fig = go.Figure(data=[
                go.Bar(x=x_values, y=y_values, marker_color='lightblue')
            ])
            
            fig.update_layout(
                title=title,
                xaxis_title=x_label,
                yaxis_title=y_label,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'bar',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_line_chart(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a line chart"""
        try:
            data = data_config.get('data', [])
            x_values = data_config.get('x_values', [])
            y_values = data_config.get('y_values', [])
            title = data_config.get('title', 'Line Chart')
            x_label = data_config.get('x_label', 'X Axis')
            y_label = data_config.get('y_label', 'Y Axis')
            
            if not data and (not x_values or not y_values):
                # Generate sample data
                x_values = list(range(1, 11))
                y_values = [10, 15, 13, 17, 20, 18, 25, 22, 28, 30]
            
            fig = go.Figure(data=[
                go.Scatter(x=x_values, y=y_values, mode='lines+markers', line=dict(color='blue'))
            ])
            
            fig.update_layout(
                title=title,
                xaxis_title=x_label,
                yaxis_title=y_label,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'line',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_scatter_plot(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a scatter plot"""
        try:
            x_values = data_config.get('x_values', [])
            y_values = data_config.get('y_values', [])
            title = data_config.get('title', 'Scatter Plot')
            x_label = data_config.get('x_label', 'X Axis')
            y_label = data_config.get('y_label', 'Y Axis')
            
            if not x_values or not y_values:
                # Generate sample data
                np.random.seed(42)
                x_values = np.random.randn(50)
                y_values = x_values * 0.5 + np.random.randn(50) * 0.1
            
            fig = go.Figure(data=[
                go.Scatter(x=x_values, y=y_values, mode='markers', marker=dict(size=8, color='red'))
            ])
            
            fig.update_layout(
                title=title,
                xaxis_title=x_label,
                yaxis_title=y_label,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'scatter',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_pie_chart(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a pie chart"""
        try:
            labels = data_config.get('labels', [])
            values = data_config.get('values', [])
            title = data_config.get('title', 'Pie Chart')
            
            if not labels or not values:
                # Generate sample data
                labels = ['Wins', 'Losses', 'Overtime Losses']
                values = [45, 30, 7]
            
            fig = go.Figure(data=[
                go.Pie(labels=labels, values=values, hole=0.3)
            ])
            
            fig.update_layout(
                title=title,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'pie',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_heatmap(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a heatmap"""
        try:
            data = data_config.get('data', [])
            x_labels = data_config.get('x_labels', [])
            y_labels = data_config.get('y_labels', [])
            title = data_config.get('title', 'Heatmap')
            
            if not data:
                # Generate sample data
                np.random.seed(42)
                data = np.random.rand(5, 5)
                x_labels = ['Team A', 'Team B', 'Team C', 'Team D', 'Team E']
                y_labels = ['Goals', 'Assists', 'Points', 'Wins', 'Losses']
            
            fig = go.Figure(data=go.Heatmap(
                z=data,
                x=x_labels,
                y=y_labels,
                colorscale='Viridis'
            ))
            
            fig.update_layout(
                title=title,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'heatmap',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_box_plot(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a box plot"""
        try:
            data = data_config.get('data', [])
            labels = data_config.get('labels', [])
            title = data_config.get('title', 'Box Plot')
            
            if not data:
                # Generate sample data
                np.random.seed(42)
                data = [
                    np.random.normal(0, 1, 100),
                    np.random.normal(2, 1.5, 100),
                    np.random.normal(-1, 0.5, 100)
                ]
                labels = ['Group A', 'Group B', 'Group C']
            
            fig = go.Figure()
            for i, (d, label) in enumerate(zip(data, labels)):
                fig.add_trace(go.Box(y=d, name=label))
            
            fig.update_layout(
                title=title,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'box',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_histogram(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a histogram"""
        try:
            data = data_config.get('data', [])
            title = data_config.get('title', 'Histogram')
            x_label = data_config.get('x_label', 'Values')
            y_label = data_config.get('y_label', 'Frequency')
            
            if not data:
                # Generate sample data
                np.random.seed(42)
                data = np.random.normal(0, 1, 1000)
            
            fig = go.Figure(data=[
                go.Histogram(x=data, nbinsx=30, marker_color='lightgreen')
            ])
            
            fig.update_layout(
                title=title,
                xaxis_title=x_label,
                yaxis_title=y_label,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'histogram',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_area_chart(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate an area chart"""
        try:
            x_values = data_config.get('x_values', [])
            y_values = data_config.get('y_values', [])
            title = data_config.get('title', 'Area Chart')
            x_label = data_config.get('x_label', 'X Axis')
            y_label = data_config.get('y_label', 'Y Axis')
            
            if not x_values or not y_values:
                # Generate sample data
                x_values = list(range(1, 11))
                y_values = [10, 15, 13, 17, 20, 18, 25, 22, 28, 30]
            
            fig = go.Figure(data=[
                go.Scatter(x=x_values, y=y_values, fill='tonexty', fillcolor='rgba(0,100,80,0.2)', line=dict(color='rgb(0,100,80)'))
            ])
            
            fig.update_layout(
                title=title,
                xaxis_title=x_label,
                yaxis_title=y_label,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'area',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_radar_chart(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a radar chart"""
        try:
            categories = data_config.get('categories', [])
            values = data_config.get('values', [])
            title = data_config.get('title', 'Radar Chart')
            
            if not categories or not values:
                # Generate sample data
                categories = ['Goals', 'Assists', 'Points', 'Plus/Minus', 'Shots', 'Hits']
                values = [25, 30, 55, 15, 150, 80]
            
            fig = go.Figure(data=go.Scatterpolar(
                r=values,
                theta=categories,
                fill='toself',
                name='Player Stats'
            ))
            
            fig.update_layout(
                polar=dict(
                    radialaxis=dict(
                        visible=True,
                        range=[0, max(values) * 1.2]
                    )),
                showlegend=False,
                title=title
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'radar',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
    
    def _generate_bubble_chart(self, data_config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a bubble chart"""
        try:
            x_values = data_config.get('x_values', [])
            y_values = data_config.get('y_values', [])
            sizes = data_config.get('sizes', [])
            labels = data_config.get('labels', [])
            title = data_config.get('title', 'Bubble Chart')
            
            if not x_values or not y_values:
                # Generate sample data
                np.random.seed(42)
                x_values = np.random.rand(20)
                y_values = np.random.rand(20)
                sizes = np.random.rand(20) * 100
                labels = [f'Player {i+1}' for i in range(20)]
            
            fig = go.Figure(data=[
                go.Scatter(
                    x=x_values,
                    y=y_values,
                    mode='markers',
                    marker=dict(
                        size=sizes,
                        sizemode='area',
                        sizeref=2.*max(sizes)/(40.**2),
                        sizemin=4
                    ),
                    text=labels,
                    hovertemplate='<b>%{text}</b><br>' +
                                'X: %{x}<br>' +
                                'Y: %{y}<br>' +
                                'Size: %{marker.size}<br>' +
                                '<extra></extra>'
                )
            ])
            
            fig.update_layout(
                title=title,
                template='plotly_white'
            )
            
            return {
                'graph_data': fig.to_dict(),
                'graph_type': 'bubble',
                'title': title
            }
        except Exception as e:
            return {'error': str(e)}
