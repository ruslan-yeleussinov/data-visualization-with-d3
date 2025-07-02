import * as d3 from "d3";

const url = 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json';

document.addEventListener('DOMContentLoaded', function () {
  const container = d3
  .select('body')
  .append('div')
  .attr('id', 'container');

  const title = d3
    .select('div#container')
    .append('div')
    .attr('id', 'title')
    .text('United States GDP');

  fetch(url)
  .then(response => response.json())
  .then(data => { 

    const dataset = data.data.map(item => [new Date(item[0]).getTime(), item[1]]);

    const w = 800;
    const h = 400;
    const padding = 60; 

    const xScale = d3
      .scaleTime()
      .domain(d3.extent(dataset, d => d[0]))
      .range([padding, w - padding]);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(dataset, d => d[1])])
      .range([h - padding, padding]);

    const svg = d3
      .select('div#container')
      .append('svg')
      .attr('width', w)
      .attr('height', h)
      .style('background-color', 'white');

    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    svg
      .append('g')
      .attr('transform', 'translate(0,' + (h - padding) + ')')
      .attr('id', 'x-axis')
      .call(xAxis);

    svg
      .append('g')
      .attr('transform', 'translate(60, 0)')
      .attr('id', 'y-axis')
      .call(yAxis);

    svg
      .selectAll('rect')
      .data(dataset)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d[0]))
      .attr('y', d => yScale(d[1]))
      .attr('width', (w - 2 * padding) / dataset.length)
      .attr('height', d => h - padding - yScale(d[1]))
      .attr('fill', '#0398ca')
      .attr('data-date', (d, i) => data.data[i][0])
      .attr('data-gdp', (d, i) => data.data[i][1])
      .on('mouseover', function(event, d) {
        tooltip.style('opacity', 0.9)
          .html(
            `${data.data[dataset.indexOf(d)][0]}<br>$${d[1].toLocaleString()} Billion`
          )
          .attr('data-date', data.data[dataset.indexOf(d)][0])
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 28) + 'px');
      })
      .on('mousemove', function(event) {
        tooltip.style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 28) + 'px');
      })
      .on('mouseout', function() {
        tooltip.style('opacity', 0);
      });

    // Create tooltip div
    const tooltip = d3.select('body')
      .append('div')
      .attr('id', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background', '#fff')
      .style('border', '1px solid #333')
      .style('padding', '8px')
      .style('pointer-events', 'none');
  });
});