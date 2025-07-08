import * as d3 from "d3";

document.addEventListener('DOMContentLoaded', function () {
  const w = 1200;
  const treeHeight = 720;    
  const legendHeight = 50; 
  const h = treeHeight + legendHeight;


  fetch("https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/movie-data.json")
    .then(res => res.json())
    .then(data => {

      drawTreemap(data);
    
      function drawTreemap(data) {
        // Create SVG element
        const svg = d3.select("body")
          .append("svg")
          .attr("width", w)
          .attr("height", h)
          .attr("id", "treemap");

        // Create a treemap layout
        const treemap = d3.treemap()
          .size([w, treeHeight])
          .padding(1);

        // Create a color scale
        const colorScale = d3.scaleOrdinal()
          .domain(data.children.map(d => d.name))
          .range(d3.schemeCategory10);

        // Draw treemap for Movie Sales data
        const movieRoot = d3.hierarchy(data)
          .sum(d => d.value)
          .sort((a, b) => b.value - a.value);
        treemap(movieRoot);

        svg.selectAll("g.movie")
          .data(movieRoot.leaves())
          .enter()
          .append("g")
          .attr("class", "movie")
          .attr("transform", d => `translate(${d.x0}, ${d.y0})`)
          .append("rect")
          .attr("width", d => d.x1 - d.x0)
          .attr("height", d => d.y1 - d.y0)
          .attr('class', 'tile')
          .attr("fill", d => colorScale(d.data.category))
          .attr("data-name", d => d.data.name)
          .attr("data-category", d => d.data.category)
          .attr("data-value", d => d.data.value)
          .on("mouseover", function(event, d) {
            d3.select(this)
              .attr("fill", "orangered");
            const tooltip = d3.select("#tooltip");
            tooltip.transition().duration(200).style("opacity", 0.9);
            tooltip.html(`${d.data.name}<br>Category: ${d.data.category}<br>Value: $${d.data.value}`)
              .attr("data-value", d.data.value)
              .style("left", (event.pageX + 5) + "px")
              .style("top", (event.pageY - 28) + "px");
          })
          .on("mouseout", function(event, d) {
            d3.select(this)
              .attr("fill", colorScale(d.data.category));
            d3.select("#tooltip").transition().duration(500).style("opacity", 0);
          });

        // Add text labels to the rectangles
        svg.selectAll("g.movie")
          .append("text")
          .attr("x", 4)
          .attr("y", 12)
          .attr("class", "tile-label")
          .style("font-size", "10px")
          .style("fill", "#000")
          .style("pointer-events", "none")
          .each(function (d) {
            const el = d3.select(this);
            const rectWidth = d.x1 - d.x0;
            const words = d.data.name.split(" ");
            let line = [];
            let lineNumber = 0;
            const lineHeight = 12;

            let testLine = "";
            const tempText = svg.append("text")
              .style("font-size", "10px")
              .style("visibility", "hidden");

            words.forEach((word, i) => {
              const newLine = [...line, word].join(" ");
              tempText.text(newLine);
              const textLength = tempText.node().getComputedTextLength();

              if (textLength < rectWidth - 6) {
                line.push(word);
              } else {
                el.append("tspan")
                  .attr("x", 4)
                  .attr("y", 12 + lineNumber * lineHeight)
                  .text(line.join(" "));
                line = [word];
                lineNumber++;
              }
            });

            if (line.length > 0) {
              el.append("tspan")
                .attr("x", 4)
                .attr("y", 12 + lineNumber * lineHeight)
                .text(line.join(" "));
            }

            tempText.remove(); 
          });

        // Create tooltip
        d3.select("body")
          .append("div")
          .attr("id", "tooltip")
          .style("opacity", 0)
          .style("position", "absolute")
          .style("background", "rgba(0,0,0,0.8)")
          .style("color", "#fff")
          .style("padding", "8px")
          .style("border-radius", "4px")
          .style("pointer-events", "none");

        // Create legend
        const legendItemsPerRow = 7;
        const legendItemWidth = 130;
        const legendItemHeight = 25;

        const legend = svg.append("g")
          .attr("id", "legend")
          .attr("transform", `translate(${w / 2 - 430}, ${treeHeight + 20})`)
          .selectAll("g")
          .data(colorScale.domain())
          .enter()
          .append("g")
          .attr("class", "legend-item")
          .attr("transform", (d, i) => {
            const x = (i % legendItemsPerRow) * legendItemWidth;
            const y = Math.floor(i / legendItemsPerRow) * legendItemHeight;
            return `translate(${x}, ${y})`;
          })
          .on("mouseover", function(event, d) {
            svg.selectAll(".movie rect")
              .filter(rect => rect.data.category === d)
              .attr("fill", "orangered");
          })
          .on("mouseout", function(event, d) {
            svg.selectAll(".movie rect")
              .filter(rect => rect.data.category === d)
              .attr("fill", colorScale(d));
          });

        legend.append("rect")
          .attr("class", "legend-item")
          .attr("width", 18)
          .attr("height", 18)
          .attr("fill", colorScale);

        legend.append("text")
          .attr("x", 24)
          .attr("y", 14)
          .text(d => d)
          .style("font-size", "12px")
          .style("fill", "#333");
      }
    })
    .catch(error => {
      console.error("Error loading data:", error);
      d3.select("body").append("p").text("Error loading data. Please try again later.");
    });
});