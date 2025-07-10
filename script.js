import * as d3 from "d3";

document.addEventListener('DOMContentLoaded', function () {
  // Fetch the GDP data
  fetch('https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json')
  .then(response => response.json())
  .then(data => { 

    // Parse the data
    const dataset = data.data.map(item => [new Date(item[0]), item[1]]);

    // Set dimensions and padding
    const w = 1280;
    const h = 540;
    const padding = 60; 

    // Create SVG container
    const svg = d3
      .select('body')
      .append('svg')
      .attr("viewBox", `0 0 ${w} ${h}`) // Set the viewBox for responsive SVG
      .attr("preserveAspectRatio", "xMidYMid meet") // Preserve aspect ratio
      .attr("class", "responsive-svg"); // Add class for responsive SVG

    // Add title
    svg
      .append('text')
      .attr('x', w / 2)
      .attr('y', padding / 2 + 20)
      .attr('text-anchor', 'middle') 
      .attr('id', 'title')
      .style('font-size', '2.5em')
      .text('United States GPD');

    // Create scales
    const xScale = d3
      .scaleTime()
      .domain(d3.extent(dataset, d => d[0]))
      .range([padding, w - padding]);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(dataset, d => d[1])])
      .range([h - padding, padding]);

    // Create axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    svg
      .append('g')
      .attr('transform', `translate(0, ${h - padding})`)
      .attr('id', 'x-axis')
      .call(xAxis);

    svg
      .append('g')
      .attr('transform', `translate(${padding}, 0)`)
      .attr('id', 'y-axis')
      .call(yAxis);

    // Create rectangles for the bars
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
        tooltip
          .style('opacity', 0.9)
          .html(
            `${data.data[dataset.indexOf(d)][0]}<br>$${d[1].toLocaleString()} Billion`
          )
          .attr('data-date', data.data[dataset.indexOf(d)][0])
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 30) + 'px');
        
        d3
          .select(this)
          .attr('fill', 'orange');
      })
      .on('mousemove', function(event) {
        tooltip
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 30) + 'px');
      })
      .on('mouseout', function() {
        tooltip
          .style('opacity', 0);

        d3
          .select(this)
          .attr('fill', '#0398ca');
      });

    // Create tooltip div
    const tooltip = d3
      .select('body')
      .append('div')
      .attr('id', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background', '#fff')
      .style('border', '1px solid #555')
      .style('padding', '10px')
      .style('pointer-events', 'none');
  });
});